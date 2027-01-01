import type { TextosParciales } from '../es';
import { githubId } from '../github/id';
import { terminalRemotaId } from '../terminalRemota/id';
import { agendaId } from '../agenda/id';
import { editoresId } from '../editores/id';
import { piezasTerminalId } from '../piezasTerminal/id';
import { instalacionesId } from '../instalaciones/id';
import { exportarProyectoId } from '../exportarProyecto/id';
import { topologiaId } from '../topologia/id';
import { q10Id } from '../q10/id';
import { q8Id } from '../q8/id';
import { q11Id } from '../q11/id';
import { qa022Id } from '../qa022/id';
import { r11Id } from '../r11/id';
import { textosP8 } from '../p8';
import { r17Id } from '../r17';
import { r18Id } from '../r18';
import { r19Id } from '../r19';
import { trasladoId } from '../traslado/id';
import { p10Id } from '../p10/id';
import { p4vozId } from '../p4voz/id';
import { p4Id } from '../p4/id';
import { p5Id } from '../p5/id';
import { p11aId } from '../p11a/id';
import { p11dId } from '../p11d/id';
import { r20Id } from '../r20/id';
import { r21Id } from '../r21/id';
import { p11cId } from '../p11c/id';
import { p2Id } from '../p2/id';
import { p3Id } from '../p3/id';
import { p6Id } from '../p6/id';
import { p7Id } from '../p7/id';
import { p11bId } from '../p11b/id';
import { p11eId } from '../p11e/id';
import { reporteId } from '../reporte/id';
import { q5bId } from '../q5b/id';
import { telegramPantallaId } from '../telegramPantalla/id';
import { p12Id } from '../p12/id';

const plural = (n: number, texto: string): string => `${n} ${texto}`;

/**
 * Claves añadidas después de la traducción inicial (D47 en adelante), en este idioma. Se fusionan
 * sobre el diccionario principal al cargar (ver `i18n/index.ts`); lo que falte sale en inglés.
 * Las claves pendientes las lista `node scripts/i18n-faltantes.mjs`.
 */
const p8Id = textosP8('id');

export const idExtra: TextosParciales = {
  clienteHttpUi: {
    regionIdioma: 'Bahasa menurut negara (Accept-Language)',
    regionPlaceholder: 'Pilih negara…',
    respuesta: 'Respons',
  },
  tarjetaProyecto: {
    detalles: 'Detail',
    compartir: 'Bagikan',
  },
  guiaVideo: {
    noDisponible: 'Video ini tidak tersedia di versi ini.',
  },
  tareas: {
    repoEjecutaResumen: 'Isi repositori dijalankan apa adanya',
  },
  app: { lema: 'Lingkungan lokal Anda, siap dipakai' },
  resumenGlobal: {
    cortoApagado: 'Semua mati',
    cortoEncendidos: (n) => `${n} berjalan`,
    cortoErrores: (n) => plural(n, 'bermasalah'),
    cortoCargando: 'Menyambung…',
    cortoSinConexion: 'Luring',
    irAServicios: 'Buka Layanan',
    /** Texto largo de la pastilla (D54c): con un solo error nombra el servicio. */
    errorServicio: (nombre: string) => `${nombre}: galat`,
    variosErrores: (n: number) => `${n} layanan bermasalah`,
    irAlServicio: 'Buka layanan',
    problemasInicio: (n: number) => `${n} masalah di Beranda`,
  },
  acciones: {
    aumentar: 'Tambah',
    disminuir: 'Kurangi',
    irA: (destino: string) => `Buka ${destino}`,
    elegirOpcion: 'Pilih salah satu opsi',
    ejemploPrefijo: 'Mis.:',
    copiarCompleto: 'Salin seluruh teks',
  },
  errores: {
    uacHuerfano:
      'Jika muncul jendela izin Windows, Anda dapat membatalkannya: jendela itu tidak lagi melakukan apa pun.',
    codigos: {
      'acme.fallo': 'Permintaan ke Let’s Encrypt tidak dapat diselesaikan.',
      'acme.dns_sin_verificar':
        'Let’s Encrypt belum melihat catatan TXT «_acme-challenge». Pastikan Anda sudah membuatnya di DNS domain Anda dan coba lagi beberapa menit lagi.',
      'acme.pedido_caducado': 'Permintaan ke Let’s Encrypt kedaluwarsa. Mulai lagi.',
      ...terminalRemotaId.codigos,
      ...agendaId.codigos,
      ...p7Id.codigos,
      ...editoresId.codigos,
      ...githubId.codigos,
      ...p11dId.codigos,
      ...r20Id.codigos,
      ...r21Id.codigos,
      ...piezasTerminalId.codigos,
      ...instalacionesId.codigos,
      ...exportarProyectoId.codigos,
      ...p11cId.codigos,
      'contenedores.compose_proyecto_ajeno':
        'Sudah ada kontainer dengan nama proyek Compose ini yang dijalankan dari folder lain. Tidak ada yang diubah agar proyek tidak tercampur.',
      'contenedores.compose_proveedor':
        'Berkas Compose ini mendeklarasikan provider: Compose akan menjalankan program dari folder proyek di komputer Anda. Proyek tidak dijalankan maupun dihentikan.',
      'contenedores.no_detenido':
        'Hanya kontainer yang sudah dihentikan yang dapat dihapus. Hentikan dulu.',
      'contenedores.imagen_en_uso': 'Sebuah kontainer memakai image ini: tidak dapat dihapus.',
      'contenedores.sin_archivo_compose':
        'Proyek ini tidak memiliki berkas compose.yaml atau docker-compose.yml di foldernya.',
      'contenedores.sin_compose':
        '{motor} tidak memiliki Compose. Pasang plugin Compose milik engine (Docker Desktop sudah menyertakannya).',
      'ia.uso_destino_existe':
        'Sudah ada berkas dengan nama itu (.csv ditambahkan). Pilih nama lain agar tidak tertimpa.',
      'ia.uso_no_guardado':
        'Riwayat penggunaan AI tidak dapat disimpan. Periksa ruang disk dan izin folder data.',
      'ia.uso_sin_confirmar':
        'Konfirmasi sebelum menghapus riwayat penggunaan AI: tidak dapat dibatalkan.',
      'herramientas.juego_invalido': 'Data tidak valid pada cuplikan: {campo}.',
      'herramientas.juego_sin_runtime': '{lenguaje} belum terpasang. Pasang dari Versi.',
      'herramientas.juego_ocupado': 'Sudah ada cuplikan yang berjalan.',
      'herramientas.juego_no_lanza':
        'Interpreter tidak dapat dimulai. Periksa apakah versinya masih terpasang.',
      'herramientas.voz_ruta_voz':
        'Folder tempat suara terpasang memiliki karakter yang tidak didukung program suara (misalnya huruf dari alfabet lain). Pindahkan folder data aplikasi ke lokasi tanpa karakter tersebut.',
      'herramientas.transcripcion_ruta_modelo':
        'Folder tempat model terpasang memiliki karakter yang tidak didukung program transkripsi (misalnya huruf dari alfabet lain). Pindahkan folder data aplikasi ke lokasi tanpa karakter tersebut.',
      'herramientas.motor_sin_confirmar': 'Unduhan harus dikonfirmasi sebelum memasang.',
      'herramientas.motor_desconocido': 'Paket itu tidak ada di katalog atau belum terpasang.',
      'herramientas.motor_ocupado': 'Sudah ada pemasangan yang berjalan. Tunggu sampai selesai.',
      'herramientas.salida_invalida': 'Itu tidak dapat disimpan dengan jenis berkas tersebut.',
      'herramientas.ocr_fallo': 'Teks pada gambar tidak dapat dibaca.',
      'herramientas.ocr_ocupada': 'Sudah ada pembacaan yang berjalan. Tunggu sampai selesai.',
      'herramientas.ocr_sin_motor': 'Pembacaan gambar tidak tersedia di jendela ini.',
      'herramientas.ocr_imagen_grande':
        'Gambar terlalu besar untuk dibaca ({ancho}×{alto} px; maksimum {maximo}).',
      'herramientas.ocr_idioma': 'Pilih satu sampai tiga bahasa yang sudah terpasang.',
      'herramientas.ocr_idioma_no_instalado':
        'Bahasa “{idioma}” belum terpasang. Pasang dulu sebelum membaca.',
      'herramientas.ocr_plazo':
        'Pembacaan memakan waktu lebih dari {segundos} detik dan dibatalkan.',
      'herramientas.ocr_cancelada': 'Pembacaan dibatalkan.',
      'herramientas.ocr_opciones': 'Opsi pembacaan tidak valid.',
      'herramientas.voz_fallo': 'Teks tidak dapat diubah menjadi suara.',
      'herramientas.voz_ocupada': 'Sudah ada konversi yang berjalan. Tunggu sampai selesai.',
      'herramientas.voz_sin_motor': 'Program suara belum terpasang.',
      'herramientas.voz_no_instalada': 'Suara itu belum terpasang.',
      'herramientas.voz_texto_vacio': 'Ketik teks yang ingin Anda dengar.',
      'herramientas.voz_texto_largo':
        'Teks terlalu panjang untuk dikonversi sekaligus (maksimum {maximo} karakter).',
      'herramientas.voz_plazo':
        'Konversi memakan waktu lebih dari {segundos} detik dan dibatalkan.',
      'herramientas.voz_cancelada': 'Konversi dibatalkan.',
      'herramientas.transcripcion_fallo': 'Audio tidak dapat ditranskripsikan.',
      'herramientas.transcripcion_ocupada':
        'Sudah ada transkripsi yang berjalan. Tunggu sampai selesai.',
      'herramientas.transcripcion_sin_motor': 'Program transkripsi belum terpasang.',
      'herramientas.transcripcion_sin_modelo': 'Model yang dipilih belum terpasang.',
      'herramientas.transcripcion_formato':
        'Format audio itu tidak dapat ditranskripsikan. Format yang didukung: {formatos}.',
      'herramientas.transcripcion_archivo': 'Audio itu tidak dapat dibaca.',
      'herramientas.transcripcion_grande':
        'Audio terlalu panjang atau terlalu besar (maksimum {maximo}).',
      'herramientas.transcripcion_vacia': 'Audio kosong atau tidak ada suara bicara.',
      'herramientas.transcripcion_plazo':
        'Transkripsi memakan waktu lebih dari {segundos} detik dan dibatalkan.',
      'herramientas.transcripcion_cancelada': 'Transkripsi dibatalkan.',
      'grabacion.config_invalida': 'Pengaturan perekaman tidak valid.',
      'grabacion.sin_confirmar': 'Konfirmasikan dulu apa yang akan direkam.',
      'grabacion.ocupada': 'Sudah ada perekaman yang berjalan.',
      'grabacion.fuente_invalida':
        'Layar atau jendela itu tidak tersedia lagi. Segarkan daftarnya.',
      'grabacion.area_invalida': 'Area yang dipilih tidak valid. Pilih lagi.',
      'grabacion.no_disponible': 'Layar tidak dapat direkam di komputer ini.',
      'grabacion.permiso_denegado':
        'Sistem tidak mengizinkan perekaman layar. Berikan izin di pengaturan sistem.',
      'grabacion.sin_grabacion': 'Tidak ada rekaman untuk disimpan.',
      'grabacion.trozo_invalido': 'Perekam mengirim data tidak valid dan berhenti.',
      'grabacion.escritura_fallo': 'Rekaman tidak dapat ditulis ke disk. Periksa ruang kosong.',
      'grabacion.destino_invalido': 'Tidak dapat menyimpan ke lokasi itu.',
      'grabacion.destino_existe': 'Berkas dengan nama itu sudah ada; tidak ditimpa.',
      'herramientas.wsl_faltan_requisitos':
        'Distribusi kekurangan program ({faltan}). Instal dengan perintah di panduan (meminta kata sandi Linux Anda) lalu coba lagi.',
      'herramientas.wsl_instalacion_fallo':
        'Penginstal resmi tidak selesai dengan baik (kode {codigo}). Tidak ada berkas Anda yang diubah; periksa koneksi internet lalu coba lagi.',
      'herramientas.config_sin_confirmar':
        'Konfirmasi perubahan sebelum melanjutkan: tidak ada yang ditulis.',
      'herramientas.tema_invalido':
        'Tema Oh My Posh tidak valid atau berubah sejak diunduh. Unduh ulang temanya.',
      'herramientas.path_respaldo_distinto':
        'Cadangan berubah sejak ditampilkan sehingga tidak diterapkan. Buka lagi dan periksa.',
      'herramientas.path_respaldo_ajeno':
        'Cadangan itu bukan dari sesi ini sehingga tidak diterapkan dengan satu klik. Buka sebagai usulan dan simpan dengan cara biasa.',
      'herramientas.path_invalido':
        'Entri PATH ke-{entrada} tidak valid ({razon}). Tidak ada yang disimpan.',
      'herramientas.path_largo':
        'PATH hasil berukuran {longitud} karakter dan batas maksimumnya {maximo}. Hapus beberapa entri lalu coba lagi.',
      'herramientas.path_cambiado':
        'PATH berubah saat Anda mengeditnya (program lain mengubahnya). Muat ulang dan ulangi perubahan.',
      'herramientas.path_sin_confirmar': 'Konfirmasi untuk mengubah PATH tidak ada.',
      'herramientas.path_sin_respaldo':
        'Tidak ada cadangan untuk dipulihkan, atau cadangan sebelumnya tidak dapat disimpan. Tidak ada yang diubah.',
      'herramientas.path_cancelado': 'Izin administrator dibatalkan: PATH sistem tidak berubah.',
      'herramientas.path_no_guardado': 'PATH tidak dapat disimpan ({motivo}).',
      'herramientas.descomprimir_invalido':
        'Berkas rusak atau bukan berkas terkompresi yang valid.',
      'herramientas.descomprimir_necesita_7zip':
        'Format ini (.gz, .bz2, atau .xz tunggal, .cab, .iso…) tidak dapat dibuka di sini. ZIP, 7z, RAR, tar.gz, tar.bz2, dan tar.xz bisa.',
      'herramientas.descomprimir_formato':
        'Windows ini tidak dapat membuka berkas {formato} dengan aman: program «tar»-nya tidak mendukungnya atau isinya tidak dapat dibaca. Coba format lain atau perbarui Windows.',
      'herramientas.descomprimir_sin_confirmar': 'Konfirmasi untuk mengekstrak tidak ada.',
      'herramientas.descomprimir_peligroso':
        'Arsip berisi jalur berbahaya atau telah dimanipulasi: tidak ada yang diekstrak ({nombre}).',
      'herramientas.descomprimir_cifrado':
        'Arsip dilindungi sandi dan alat ini tidak dapat membukanya.',
      'herramientas.descomprimir_metodo':
        'Arsip menggunakan metode kompresi yang tidak didukung alat ini.',
      'herramientas.descomprimir_demasiado':
        'Arsip melebihi batas keamanan ({limite}, maksimum {maximo}). Anda bisa menaikkannya di Lanjutan jika memercayai file ini.',
      'herramientas.descomprimir_pisa':
        'Ada file yang sudah ada dan akan ditimpa ({cantidad}): {lista}. Konfirmasi menimpa tidak ada.',
      'herramientas.descomprimir_conflicto':
        'Ada file di tempat yang seharusnya folder (atau sebaliknya): {nombre}.',
      'herramientas.descomprimir_destino': 'Folder tujuan tidak valid (itu sebuah file).',
      'herramientas.descomprimir_ocupado': 'Sudah ada ekstraksi yang berjalan.',
      ...p11aId.errores,
      ...p11eId.errores,
      'chat.argumento_invalido': 'Argumen tidak valid: {campo}.',
      'chat.no_existe': 'Percakapan itu sudah tidak ada.',
      'chat.no_guardado':
        'Riwayat Chat tidak dapat disimpan. Periksa ruang disk dan izin folder data.',
      'chat.mensaje_vacio': 'Tulis pesan atau lampirkan gambar.',
      'chat.mensaje_largo': 'Pesan terlalu panjang (maksimum {maximo} karakter).',
      'chat.datos_sensibles':
        'Pesan tampaknya berisi kunci atau rahasia ({cantidad}). Putuskan apakah akan menghapusnya sebelum mengirim.',
      'chat.nube_sin_aceptar':
        'Sebelum mengirim, setujui pemberitahuan cloud untuk: {proveedores}.',
      'chat.sin_modelo':
        'Tidak ada model lokal yang tersedia. Instal satu di AI › Lokal atau pilih penyedia cloud.',
      'chat.sin_vision':
        'Model ini tidak mendukung gambar. Pilih model dengan kemampuan visual atau hapus gambarnya.',
      'chat.imagen_invalida': 'Gambar tidak valid: gunakan PNG, JPEG, atau WebP hingga 5 MB.',
      'chat.imagen_grande':
        'Gambar memiliki terlalu banyak piksel: paling banyak {megapixeles} megapiksel.',
      'chat.demasiadas_imagenes': 'Maksimal {maximo} gambar per pesan.',
      'chat.reservado':
        'Informasi itu tidak diizinkan demi menjaga keutuhan proyek. Dengan senang hati saya jelaskan cara memakai bagian mana pun dari WolfCore Dev.',
      'chat.nombre_archivo':
        'Nama sebuah file tidak bisa dipakai di komputer ini. Minta model memberi nama yang lebih sederhana.',
      'chat.fuera_de_normas':
        'Pertanyaan ini di luar aturan Chat. Untuk bantuan dengan WolfCore Dev, tanyakan kepada Zen-Pas.',
      'chat.ocupado': 'Percakapan ini sedang menunggu balasan.',
      'chat.demasiadas':
        'Terlalu banyak balasan sedang berjalan. Tunggu atau hentikan salah satunya.',
      'chat.sin_respuesta': 'Model tidak mengembalikan balasan. Coba lagi atau pilih model lain.',
      'chat.combo_sin_opciones':
        'Tidak ada penyedia dalam kombo yang dapat dipakai sekarang (kunci atau model tidak ada).',
      'voz.sin_via': 'Dikte suara nonaktif. Aktifkan di AI › Suara.',
      'voz.audio_invalido': 'Audio yang direkam tidak valid. Coba lagi.',
      'voz.audio_largo': 'Audio lebih dari {segundos} detik.',
      'voz.sin_texto': 'Tidak ada yang dapat dipahami dari audio.',
      'voz.formato_local':
        'Transkripsi lokal tidak mendukung format audio ini: pilih penyedia di AI › Suara.',
      'voz.nube_sin_aceptar': 'Setujui di AI › Suara bahwa audio keluar dari komputer Anda.',
      'voz.nube_sin_confirmar':
        'Tandai bahwa Anda paham audio keluar dari komputer sebelum menyimpan.',
      'voz.sin_modelo': 'Isi model transkripsi di AI › Suara.',
      'voz.proveedor_sin_audio': 'Penyedia itu tidak menawarkan transkripsi audio.',
      'voz.argumento_invalido': 'Nilai tidak valid di pengaturan suara: {campo}.',
      'voz.ocupado': 'Sebuah dikte sedang ditranskripsikan: tunggu hingga selesai.',
      'voz.proveedor_sin_voz': 'Penyedia itu tidak menyediakan suara (teks ke ucapan).',
      'voz.texto_invalido': 'Teks yang akan dibacakan tidak valid.',
      'voz.lectura_sin_proveedor': 'Belum ada suara penyedia yang dipilih di AI › Suara.',
      'voz.lectura_nube_sin_aceptar': 'Setujui di AI › Suara bahwa teks keluar dari komputer Anda.',
      'voz.lectura_nube_sin_confirmar':
        'Setujui pemberitahuan dulu: teks yang dibacakan keluar dari komputer Anda.',
      'telegram.archivo_grande': 'Berkas Telegram terlalu besar.',
      'telegram.pin_formato': 'PIN harus terdiri dari 6 sampai 12 digit.',
      'telegram.pin_incorrecto': 'PIN tidak benar. Tersisa {restantes} percobaan sebelum dikunci.',
      'telegram.pin_bloqueado':
        'Tindakan jarak jauh dikunci karena PIN salah. Coba lagi dalam {minutos} menit atau reset PIN.',
      'telegram.pin_existe':
        'Sudah ada PIN. Untuk mengubahnya, gunakan “Ubah PIN” dengan PIN saat ini.',
      'telegram.sin_pin': 'Buat dulu PIN di Keamanan (PIN).',
      'telegram.codigo_incorrecto': 'Kode tidak benar. Tersisa {restantes} percobaan.',
      'telegram.codigo_caducado':
        'Kode kedaluwarsa, sudah dipakai, atau kehabisan percobaan. Minta kode baru.',
      'telegram.codigo_limite':
        'Sudah ada 3 kode diminta dalam satu jam terakhir. Tunggu {minutos} menit.',
      'telegram.codigo_requerido': 'Ketik kode yang dikirim ke email pemulihan Anda.',
      'telegram.sin_correo': 'Belum ada email pemulihan yang ditautkan.',
      'telegram.correo_envio': 'Email tidak bisa dikirim. Periksa penyedia di Email.',
      'telegram.seguridad_no_guardada':
        'Percobaan tidak bisa disimpan ke disk: demi keamanan, PIN tidak diperiksa. Periksa ruang dan izin folder data.',
      'telegram.autorizacion_requerida':
        'Untuk mengubah atau menghapus email pemulihan, ketik PIN saat ini atau kode yang dikirim ke email itu.',
      'chat.sin_confirmar': 'Konfirmasikan tindakan di dialog sebelum melanjutkan.',
      'chat.documento_tipo':
        'Jenis berkas itu tidak dapat dilampirkan: gunakan PDF, DOCX, XLSX, teks, atau kode.',
      'chat.documento_grande': 'Dokumen terlalu besar (maksimal {maximo}).',
      'chat.documento_invalido': 'Dokumen rusak atau bukan jenis yang disebutkan namanya.',
      'chat.documento_peligroso':
        'Dokumen tampak dimanipulasi (bom ZIP atau konten yang tidak diizinkan) dan tidak dibuka.',
      'chat.documento_cifrado':
        'PDF dilindungi kata sandi: hapus perlindungannya lalu lampirkan lagi.',
      'chat.documento_complejo':
        'Dokumen terlalu besar atau rumit untuk dibaca: coba dengan sebagian isinya.',
      'chat.documento_vacio':
        'Dokumen tidak berisi teks yang dapat dibaca. Jika berupa pindaian, gunakan «Gambar ke teks» di Alat.',
      'chat.documento_ocupado':
        'Dokumen lain sedang dibaca atau konversi sedang berjalan: harap tunggu sebentar.',
      'chat.documento_caducado': 'Dokumen tidak lagi siap: hapus lalu lampirkan lagi.',
      'chat.demasiados_documentos': 'Terlalu banyak dokumen: maksimal {maximo} per pesan.',
      'chat.documentos_sin_confirmar':
        'Konfirmasikan dahulu bahwa isi dokumen akan dikirim ke {proveedores}.',
      'telegram.token_invalido':
        'Teks itu tidak terlihat seperti token Telegram. Seharusnya berbentuk 123456789:AAH… (diberikan oleh @BotFather).',
      'telegram.token_rechazado':
        'Telegram tidak menerima token itu. Pastikan Anda menyalinnya secara lengkap atau minta yang baru ke @BotFather.',
      'telegram.sin_chat': 'Tautkan chat terlebih dahulu: kirim /start ke bot dan setujui di sini.',
      'telegram.sin_token': 'Simpan token bot terlebih dahulu.',
      'telegram.sin_red': 'Tidak dapat terhubung ke Telegram. Periksa koneksi internet Anda.',
      'telegram.plazo': 'Telegram tidak merespons tepat waktu. Coba lagi.',
      'telegram.respuesta_rara': 'Telegram membalas sesuatu yang tidak terduga (kode {estado}).',
      'telegram.limite': 'Telegram meminta menunggu {segundos} detik sebelum melanjutkan.',
      'telegram.conflicto':
        'Program lain sedang membaca pesan bot ini (atau ada webhook aktif). Gunakan bot khusus untuk WolfCore Dev.',
      'telegram.sin_confirmar': 'Konfirmasikan tindakan di dialog sebelum melanjutkan.',
      'telegram.chat_no_pendiente':
        'Obrolan itu tidak lagi ada di daftar tertunda. Minta mereka mengirim /start ke bot lagi.',
      'telegram.ya_vinculado':
        'Sudah ada obrolan yang tertaut. Lepaskan terlebih dahulu sebelum menyetujui yang lain.',
      'telegram.argumento_invalido': 'Argumen tidak valid: {campo}.',
      'wsl.sin_confirmar': 'Konfirmasikan tindakan di dialog sebelum melanjutkan.',
      'wsl.virtualizacion_apagada':
        'Virtualisasi dinonaktifkan di firmware (BIOS/UEFI) komputer ini. Aktifkan di sana, lalu coba lagi.',
      'wsl.ocupado': 'Instalasi WSL sedang berjalan.',
      'wsl.reinicio_fallo':
        'Mulai ulang tidak dapat dijadwalkan atau dibatalkan. Jika tidak ada yang dijadwalkan, tidak ada yang perlu dibatalkan.',
      'edicion.sin_confirmar': 'Konfirmasikan tindakan di dialog sebelum melanjutkan.',
      'edicion.sin_entender':
        'Centang kotak yang mengonfirmasi bahwa Windows akan tetap belum diaktifkan.',
      'edicion.no_es_home':
        'Windows ini tidak lagi terdeteksi sebagai edisi Home, jadi tidak ada yang diubah.',
      'edicion.no_leida': 'Edisi Windows tidak dapat dibaca, jadi tidak ada yang diubah.',
      'edicion.ocupado': 'Tindakan edisi sedang berjalan.',
      'red.red_cambio': 'Jaringan berubah saat pencarian, jadi pencarian dihentikan. Cari lagi.',
      'proyectos.paso_generar_no_omitible':
        'Langkah yang membuat proyek dengan perintah resmi tidak dapat dilewati.',
      'proyectos.sin_venv':
        'Lingkungan virtual .venv tidak ada: jalankan dulu “Buat lingkungan virtual”.',
      'ia.reglas_bloque_alterado':
        'Blok WolfCore Dev (di antara penandanya) tidak dapat diubah, dihapus, atau ditambahkan dari sini: edit hanya yang di luarnya.',
      'ia.reglas_secreto':
        'Teks baru tampaknya berisi kunci atau rahasia: tidak disimpan. Berkas ini biasanya diunggah ke repositori.',
      'ia.plantillas_grande':
        'Berkas lebih besar dari {maximo} KB: tidak tampak seperti berkas templat, tidak ada yang diimpor.',
      'ia.plantillas_clave':
        'Berkas berisi kolom kunci ("{campo}"): demi keamanan tidak ada yang diimpor. Templat tidak pernah berisi kunci.',
      'ia.plantillas_url':
        'Alamat "{nombre}" bukan http(s) yang aman atau bukan alamat resmi untuk jenisnya: tidak ada yang diimpor.',
      'ia.plantillas_nombre_repetido': 'Nama "{nombre}" muncul dua kali: ubah agar bisa diimpor.',
      'ia.plantillas_nombre_existe':
        'Sudah ada penyedia bernama "{nombre}": beri nama lain untuk mengimpornya.',
      'ia.plantillas_invalidas':
        'Berkas templat tidak valid atau berisi sesuatu yang tidak semestinya (kunci, alamat tidak aman, atau bidang tambahan): tidak ada yang diimpor.',
      'ia.plantillas_sin_confirmar': 'Konfirmasi bahwa Anda ingin mengimpor templat penyedia.',
      'conversor.rango_invalido':
        'Halaman yang dimasukkan tidak valid: gunakan nomor di dalam dokumen, misalnya 1-3, 5.',
      'conversor.pocos_pdf': 'Diperlukan 2 sampai 50 PDF untuk digabung.',
      'herramientas.fuente_no_es_tuya':
        'Font itu tidak terpasang untuk pengguna Anda: hanya font pengguna yang dapat dihapus.',
      'plantillas.sin_archivos':
        'Folder tidak punya berkas untuk disimpan: semuanya dikecualikan (misalnya .env, vendor, atau node_modules).',
      'herramientas.politica_directiva':
        'Kebijakan organisasi menetapkan kebijakan eksekusi PowerShell: tidak dapat diubah dari sini.',
      'herramientas.fuente_fallo':
        'Font tidak dapat diinstal. Periksa koneksi internet Anda lalu coba lagi.',
      'doctor.puerto_huerfano':
        'Port {puerto} milik {servicio} dipakai proses WolfCore Dev yang tertinggal ({proceso}).',
      'doctor.puerto_mismo':
        '{servicio} sudah berjalan di luar WolfCore Dev ({programa}). Anda dapat memakainya apa adanya atau menutupnya agar dikelola WolfCore Dev.',
      'respaldo_nube.carpeta_invalida':
        'Folder itu tidak dapat digunakan: pilih folder biasa yang sudah ada (bukan tautan, bukan root drive, dan bukan folder data WolfCore Dev).',
      'respaldo_nube.no_escribe':
        'Tidak dapat menulis ke folder yang dipilih. Pastikan folder itu ada dan Anda punya izin menulis.',
      'respaldo_nube.verificacion':
        'Cadangan tidak lolos verifikasi sehingga tidak disimpan. Tidak ada salinan sebelumnya yang dihapus.',
      'respaldo_nube.archivo_invalido': 'Berkas itu bukan cadangan WolfCore Dev.',
      'copias.sin_destino': 'Pilih tempat menyimpan cadangan.',
      'copias.en_curso': 'Sudah ada cadangan yang berjalan. Tunggu hingga selesai.',
      'copias.fallo': 'Cadangan tidak dapat dibuat.',
      'copias.nada_que_copiar': 'Dengan pilihan Anda, tidak ada yang perlu dicadangkan.',
      'copias.nada_que_restaurar': 'Pilih apa yang akan dipulihkan.',
      'copias.proyecto_sin_carpeta': 'Folder proyek tidak ada.',
      'copias.demasiado_grande': 'Cadangan akan terlalu besar (hingga {maximo} GB).',
      'copias.no_escribe':
        'Tidak dapat menulis ke folder cadangan. Periksa apakah folder ada dan Anda punya izin menulis.',
      'copias.verificacion': 'Cadangan gagal diverifikasi dan tidak disimpan.',
      'copias.no_encontrada': 'Cadangan itu sudah tidak ada di tujuan.',
      'copias.copia_danada': 'Cadangan rusak atau diubah: tidak ada yang dipulihkan.',
      'copias.contrasena_requerida': 'Ketik kata sandi cadangan.',
      'copias.contrasena_incorrecta': 'Kata sandi salah: tidak ada yang dipulihkan.',
      'copias.contrasena_debil': 'Kata sandi harus terdiri dari minimal {minimo} karakter.',
      'copias.clave_ilegible': 'Kunci cadangan yang tersimpan tidak dapat dibaca: ketik lagi.',
      'copias.sin_cifrado_sistema':
        'Komputer ini tidak dapat menyimpan kunci terenkripsi (enkripsi sistem tidak tersedia).',
      'copias.confirmacion': 'Konfirmasikan pemulihan untuk melanjutkan.',
      'copias.no_preparada': 'Buka lagi cadangan untuk memulihkannya.',
      'copias.sin_carpeta': 'Pilih folder tujuan pemulihan.',
      'copias.destino_existe':
        'Folder atau berkas dengan nama itu sudah ada di tujuan: tidak ada yang ditulis.',
      'copias.instancia_apagada':
        'Jalankan instans WolfCore Dev {instancia} untuk memakai basis datanya.',
      'copias.instancia_incompatible':
        'Basis data memakai mesin yang berbeda dari instans {instancia}.',
      'copias.s3_invalido': 'Kolom “{campo}” penyimpanan S3 tidak valid.',
      'copias.s3_sin_https':
        'Endpoint S3 harus memakai HTTPS (hanya 127.0.0.1 atau [::1] yang dikecualikan).',
      'copias.s3_sin_claves': 'Kunci akses atau kunci rahasia S3 belum ada.',
      'copias.s3_credenciales': 'Penyimpanan menolak kunci akses.',
      'copias.s3_no_existe': 'Bucket tidak ada di penyimpanan itu.',
      'copias.s3_red': 'Tidak dapat terhubung ke penyimpanan S3. Periksa endpoint dan jaringan.',
      'copias.s3_respuesta': 'Penyimpanan S3 membalas dengan galat ({estado}).',
      'copias.sin_cifrar':
        'Cadangan ini tidak dienkripsi padahal cadangan diatur terenkripsi: asalnya tidak dapat diperiksa.',
      'copias.nombre_no_coincide':
        'Cadangan tidak cocok dengan namanya (tanggal, komputer, atau jenis berbeda): tidak ada yang dipulihkan.',
      'wsl.no_disponible': 'WSL tidak tersedia di komputer ini.',
      'wsl.distro_invalida': 'Distribusi itu tidak ada atau tidak dapat dibuka.',
      'herramientas.ohmyposh_no_instalado': 'Oh My Posh belum terpasang: pasang terlebih dahulu.',
      'herramientas.ohmyposh_alterado':
        'Program Oh My Posh berubah sejak dipasang, sehingga profil Anda tidak ditulis. Pasang ulang.',
      'herramientas.mejora_sin_gpu':
        'GPU yang kompatibel dengan Vulkan tidak ditemukan: metode klasik digunakan, yang bukan AI.',
      'herramientas.redimension_medida': 'Ukuran untuk mengubah dimensi tidak valid.',
      'herramientas.redimension_salida':
        'Hasilnya ({ancho}×{alto} px) akan melebihi batas aman ({maximo}).',
      'herramientas.svg_invalido': 'SVG berisi elemen yang tidak dapat disimpan.',
      'herramientas.mejora_entrada_grande':
        'Gambar ({ancho}×{alto} px) terlalu besar untuk ditingkatkan dengan faktor itu: hasilnya akan melebihi {maximo}.',
      'herramientas.mejora_no_instalada': 'Program peningkatan AI belum terpasang.',
      'herramientas.mejora_fallo': 'Program peningkatan tidak dapat memproses gambar.',
      'herramientas.mejora_plazo':
        'Peningkatan memakan waktu lebih dari {segundos} dtk dan dibatalkan.',
      'herramientas.mejora_cancelada': 'Peningkatan dibatalkan.',
      'herramientas.mejora_ocupada':
        'Sudah ada peningkatan yang berjalan: harap tunggu hingga selesai.',
      'bd.diagrama_invalido': 'Diagram tidak dapat disimpan: isinya tidak valid.',
      'ia.combo_cambio': '.env berubah sejak pratinjau: lihat kembali sebelum menerapkan kombo.',
      'ia.combo_quita_clave':
        'Blok AI di .env berisi kunci tersimpan: menerapkan kombo akan menghapusnya. Konfirmasikan secara terpisah bahwa Anda ingin menghapusnya.',
      'ia.reglas_sin_confirmar': 'Konfirmasikan bahwa Anda ingin menulis aturan ke berkas proyek.',
      'ia.reglas_cambio': 'Berkas berubah sejak pratinjau: lihat kembali sebelum menulis.',
      'ia.reglas_marcas_rotas':
        'Penanda WolfCore Dev di berkas tidak lengkap atau berulang: perbaiki secara manual; tidak ada yang diubah.',
      'ia.reglas_demasiado_grande': 'Berkas terlalu besar (lebih dari 1 MiB): tidak diubah.',
      'ia.combo_invalido': 'Kombo tidak valid: periksa nama, penyedia, model, agen, dan cadangan.',
      'ia.combo_no_existe': 'Kombo sudah tidak ada.',
      'lobo.pregunta_invalida': 'Ketik pertanyaan maksimal 800 karakter.',
      'lobo.datos_sensibles':
        'Pertanyaan tampaknya berisi kunci atau rahasia: tidak ada yang dikirim.',
      'lobo.nube_sin_confirmar':
        'Untuk memakai penyedia cloud, setujui dulu pemberitahuannya: pertanyaan Anda keluar dari komputer ini.',
      'lobo.sin_modelo_local':
        'Tidak ada model Ollama lokal: nyalakan Ollama dan pasang model, atau pilih penyedia cloud.',
      'lobo.sin_respuesta': 'Asisten tidak memberikan jawaban. Coba lagi.',
      'lobo.demasiadas':
        'Zen-Pas sudah memiliki pertanyaan yang sedang diproses: tunggu hingga selesai atau batalkan.',
      'lobo.argumento_invalido': 'Nilai tidak valid ({campo}).',
      'ia.combo_sin_confirmar':
        'Konfirmasikan bahwa Anda ingin menerapkan kombo ke berkas .env proyek.',
      'ia.combo_datos_sensibles':
        'Teks tampak berisi kunci atau rahasia: tidak ada yang dikirim ke penyedia.',
      'actualizador.sin_clave':
        'Pembaruan dinonaktifkan: versi ini belum memiliki kunci publikasi yang dikonfigurasi.',
      'actualizador.firma_invalida':
        'Tanda tangan versi baru tidak dapat diverifikasi (tidak ada, tidak cocok, atau dari kunci lain): tidak ada yang diunduh atau dipasang.',
      'actualizador.url_no_permitida':
        'Versi baru mengarah ke unduhan di luar GitHub: ditolak dan tidak ada yang dipasang.',
      'doctor.copia_aislada_antigua':
        'Ada salinan terisolasi dari data WolfCore Dev (dari saat dijalankan di dalam paket MSIX): itu bukan folder yang sebenarnya dan mungkin berisi data lama. Periksa dan hapus secara manual jika tidak diperlukan.',
      'asistentes.cli_inactiva':
        'Untuk menghubungkan {asistente} diperlukan perintah wolf: tambahkan ke PATH dari Pengaturan lalu coba lagi.',
      'cli.mcp_apagado':
        'Server MCP WolfCore Dev mati. Nyalakan di Pengaturan › Server MCP lalu coba lagi.',
      'actualizador.sin_actualizacion':
        'Tidak ada pembaruan yang siap untuk tindakan itu. Periksa pembaruan lagi.',
      'actualizador.version_invalida': 'Versi yang diberikan tidak valid.',
      'actualizador.integridad':
        'Unduhan tidak cocok dengan checksum yang dipublikasikan (sha512): unduhan dibuang dan tidak ada yang dipasang.',
      'actualizador.sin_red':
        'Tidak dapat terhubung ke GitHub untuk memeriksa atau mengunduh pembaruan. Periksa koneksi Anda.',
      'actualizador.respaldo':
        'Pencadangan sebelum pembaruan gagal dibuat, sehingga tidak ada yang dipasang. Kosongkan ruang lalu coba lagi.',
      'actualizador.fallo': 'Pembaruan tidak dapat diselesaikan. Coba lagi nanti.',
      'doctor.entorno_virtualizado':
        'WolfCore Dev berjalan di dalam salinan terisolasi (paket MSIX), misalnya diluncurkan dari terminal aplikasi lain: datanya disimpan di salinan terisolasi, bukan di folder yang sebenarnya. Tutup aplikasi ini lalu buka dari menu Start.',
      'php.parche_rama_en_cambio':
        'PHP {rama} sedang diganti versinya. Tunggu hingga selesai lalu coba lagi.',
      'php.parche_procesos_ilegibles':
        'Tidak dapat memeriksa apakah ada proses PHP yang berjalan; tidak ada yang diubah.',
      'php.parche_espacio_ilegible':
        'Tidak dapat memeriksa ruang kosong di disk; pembaruan tidak disiapkan.',
      'php.parche_destino_invalido': 'Folder pembaruan PHP tidak valid; tidak ada yang dipasang.',
      'php.parche_sin_novedad': 'PHP {rama} sudah menggunakan patch terbaru yang tersedia.',
      'php.parche_no_arranca':
        'Patch PHP {rama} yang baru tidak dapat berjalan dengan php.ini Anda; patch dibuang dan semuanya tetap seperti semula.',
      'php.parche_sin_espacio':
        'Ruang kosong tidak cukup untuk menyiapkan pembaruan PHP: dibutuhkan ≈{necesarios} MB dan tersisa {libres} MB.',
      'php.parche_sin_confirmar': 'Perubahan PHP belum dikonfirmasi; tidak ada yang diubah.',
      'php.parche_no_preparado':
        'Belum ada patch yang disiapkan untuk PHP {rama}. Siapkan terlebih dahulu.',
      'php.parche_sin_anterior':
        'PHP {rama} tidak memiliki versi sebelumnya yang tersimpan untuk dikembalikan.',
      'php.parche_en_uso':
        'Masih ada proses PHP {rama} yang berjalan (misalnya dari sebuah proyek). Tutup lalu coba lagi; tidak ada yang diubah.',
      'php.parche_revertido':
        'Perubahan PHP {rama} tidak dapat diselesaikan; semuanya dibatalkan dan versi sebelumnya tetap berfungsi.',
      'php.parche_no_revertido':
        'Perubahan PHP {rama} tidak dapat diselesaikan dan tidak dapat dibatalkan sepenuhnya. Periksa Layanan dan log PHP.',
      'bd.vector_sin_bases': 'Pilih setidaknya satu basis data.',
      'bd.vector_demasiadas': 'Terlalu banyak basis data dalam satu operasi.',
      'bd.vector_ocupado': 'Operasi pgvector lain sedang berjalan. Tunggu hingga selesai.',
      'bd.vector_confirmacion': 'Konfirmasikan operasi untuk melanjutkan.',
      'bd.vector_no_instalado':
        'pgvector belum terpasang: gunakan "Pasang pgvector" di Basis data.',
      'asistentes.no_existe': 'Asisten itu tidak didukung.',
      'asistentes.no_instalado': '{asistente} belum terpasang.',
      'asistentes.no_compatible': '{asistente} belum dapat dihubungkan.',
      'asistentes.enlace_rechazado':
        '{archivo} adalah tautan (simbolis atau junction): tidak diubah.',
      'asistentes.vista_desfasada':
        'Berkas berubah setelah pratinjau. Mohon tinjau pratinjau sekali lagi.',
      'asistentes.sin_carpeta': 'Folder konfigurasi {asistente} tidak ada.',
      'asistentes.entrada_no_editable':
        'Entri wolfcore di {archivo} memiliki format yang tidak dapat diedit dengan aman; silakan edit secara manual.',
      'discos.sin_lectura': 'Kesehatan disk tidak dapat dibaca. Silakan coba lagi.',
      'discos.sin_eventos': 'Peristiwa disk tidak dapat dibaca.',
      'discos.admin_cancelado': 'Izin administrator dibatalkan: tidak ada yang dibaca.',
      'discos.admin_tiempo': 'Izin administrator tidak dijawab tepat waktu: tidak ada yang dibaca.',
      'discos.admin_fallo': 'Kesehatan disk tidak dapat dibaca dengan izin administrator.',
      'doctor.disco_atencion': 'Disk {modelo} perlu perhatian.',
      'doctor.disco_critico': 'Disk {modelo} dalam kondisi kritis: segera buat cadangan.',
      'servicios.no_encendio': '{nombre} gagal dijalankan. Periksa Layanan dan lognya.',
      'tuneles.binario_alterado':
        'Berkas {nombre} yang terpasang tidak lagi sama dengan yang diverifikasi saat pemasangan, sehingga tidak akan digunakan. Silakan pasang ulang melalui Layanan.',
      'tuneles.sitio_no_confiable': p12Id.codigos['tuneles.sitio_no_confiable'],
      'clientehttp.peticion_invalida': 'Data tidak valid dalam permintaan: {campo}.',
      'clientehttp.variable_sin_definir':
        'Variabel “{nombre}” tidak didefinisikan di lingkungan aktif.',
      'clientehttp.secreto_faltante':
        'Nilai rahasia yang tersimpan hilang: ketik ulang dan simpan permintaan atau lingkungannya.',
      'clientehttp.secreto_no_guardado':
        'Nilai rahasia tidak dapat disimpan: tidak boleh berisi pemisah baris atau melebihi 16 KB, dan enkripsi sistem harus tersedia.',
      'clientehttp.url_invalida': 'URL tidak valid.',
      'clientehttp.url_con_credenciales':
        'URL tidak boleh memuat pengguna atau kata sandi: gunakan tab autentikasi.',
      'clientehttp.protocolo': 'Hanya URL http:// dan https:// yang diterima.',
      'clientehttp.cabecera_invalida': 'Header “{nombre}” tidak valid.',
      'clientehttp.cuerpo_grande': 'Isi permintaan lebih besar dari 1 MB.',
      'clientehttp.plazo': 'Permintaan melewati batas waktu {segundos} dtk.',
      'clientehttp.cancelado': 'Permintaan dibatalkan.',
      'clientehttp.sin_conexion':
        'Tidak dapat tersambung ({motivo}). Periksa alamat, port, dan apakah server berjalan.',
      'clientehttp.certificado': 'Sertifikat server tidak dapat diverifikasi ({motivo}).',
      'clientehttp.demasiadas_redirecciones': 'Lebih dari {max} pengalihan berturut-turut.',
      'clientehttp.curl_invalido': 'Teks ini bukan perintah curl yang valid.',
      'clientehttp.curl_grande': 'Teks curl terlalu besar (maksimal 64 KB).',
      'clientehttp.no_existe': 'Item tidak ada lagi.',
      'clientehttp.limite': 'Batas jumlah item tersimpan telah tercapai.',
      'ejemplohttp.no_arranca': 'Server contoh tidak dapat dijalankan.',
      'laboratoriogit.sin_git': 'Git tidak terpasang di komputer ini.',
      'laboratoriogit.orden_invalida': 'Perintah itu tidak ada dalam daftar lab.',
      'laboratoriogit.nombre_invalido':
        'Nama hanya boleh berisi huruf, angka, tanda hubung, dan garis bawah (maksimal 30 karakter).',
      'laboratoriogit.mensaje_invalido':
        'Pesan harus satu baris, maksimal 200 karakter, dan tidak diawali “-”.',
      'laboratoriogit.archivo_invalido': 'Berkas itu bukan salah satu berkas latihan.',
      'laboratoriogit.contenido_invalido': 'Isi harus berupa teks maksimal 2000 karakter.',
      'laboratoriogit.ruta_insegura': 'Folder lab bukan folder yang diharapkan, jadi dibiarkan.',
      'laboratoriogit.fallo_sistema':
        'Sistem tidak mengizinkan folder lab disiapkan atau digunakan. Coba «Reset lab».',
      'buscar.ruta_vetada': 'Folder itu berisi data WolfCore Dev: tidak ditelusuri.',
      'buscar.resultado_caducado': 'Hasil itu tidak tersedia lagi: cari ulang.',
      'buscar.resultado_invalido': 'Hasil itu tidak dapat dibuka.',
      'diff.raiz_invalida': 'Pilih dua folder yang ada dan bukan tautan.',
      'diff.ruta_vetada': 'Folder itu berisi data WolfCore Dev: tidak dibandingkan.',
      'diff.cancelado': 'Perbandingan dibatalkan.',
      'diff.plazo': 'Perbandingan memakan waktu lebih dari {segundos} dtk dan dibatalkan.',
      'diff.memoria':
        'Perbandingan membutuhkan terlalu banyak memori (lebih dari {maximo}) dan dibatalkan.',
      'diff.ocupado': 'Sebuah perbandingan sedang berjalan: batalkan atau tunggu.',
      'diff.caducado': 'Perbandingan itu tidak tersedia lagi: bandingkan ulang.',
      'diff.archivo_invalido': 'Berkas itu tidak dapat dibandingkan lagi: berubah atau hilang.',
      'diff.fallo': 'Perbandingan gagal.',
      'red.sin_confirmar': 'Konfirmasikan tindakan di dialog sebelum melanjutkan.',
      'red.rango_no_permitido':
        'Hanya jaringan pribadi (10.x, 172.16 hingga 172.31, dan 192.168.x) dengan paling banyak 254 perangkat yang dijelajahi.',
      'red.sin_adaptador': 'Tidak ada jaringan aktif untuk dijelajahi.',
      'red.red_publica': 'Di jaringan publik, perangkat lain tidak dijelajahi.',
      'red.perfil_desconocido':
        'Tidak dapat memeriksa apakah jaringan ini pribadi atau publik, sehingga perangkat lain tidak dijelajahi.',
      'red.ocupado': 'Operasi Jaringan saya yang lain sedang berjalan: tunggu hingga selesai.',
      'red.equipo_no_valido': 'Hanya alamat IPv4 pribadi dari jaringan lokal yang diterima.',
      'red.equipo_desconocido': 'Perangkat itu tidak ada dalam daftar: baca jaringan lagi.',
      'red.mac_invalida': 'Alamat MAC tidak valid.',
      'red.alias_invalido': 'Nama perangkat itu tidak valid.',
      'red.conocidos_llenos': 'Terlalu banyak perangkat yang disimpan.',
      'red.recurso_no_valido': 'Sumber daya itu tidak ada dalam daftar perangkat.',
      'red.carpeta_no_valida': 'Folder bersama itu tidak dapat dihapus dari sini.',
      'red.lectura_fallo': 'Jaringan komputer ini tidak dapat dibaca.',
      'red.quitar_fallo': 'Berbagi folder tidak dapat dihentikan.',
      'red.velocidad_fallo': 'Kecepatan tidak dapat diukur: periksa koneksi.',
      'red.ip_publica_fallo': 'IP publik tidak dapat diperiksa: periksa koneksi.',
      'compartir.confirmacion_requerida':
        'Berbagi di internet harus dikonfirmasi di jendela WolfCore Dev.',
      'compartir.topes_invalidos':
        'Batas tidak valid: batas per file 1 sampai 4096 MB, total 1 sampai 16384 MB, dan batas per file tidak boleh melebihi total.',
      'compartir.ftp_sin_red':
        'Komputer ini tidak terhubung ke jaringan lokal: tidak ada yang bisa diajak berbagi lewat FTP.',
      'compartir.ftp_sin_puerto':
        'Tidak ada port kosong untuk FTP Bagikan (2122–2141): tutup program yang memakainya.',
      'contenedores.sin_maquina': 'Podman belum punya mesin: buat dulu di Kontainer.',
      'contenedores.maquina_existe': 'Podman sudah punya mesin: tidak dibuat mesin lain.',
      'contenedores.maquina_ocupada': 'Sudah ada operasi yang berjalan pada mesin Podman.',
      'contenedores.maquina_fallo':
        'Podman tidak dapat menyelesaikan operasi mesin (kode {codigo}). Periksa pesan Podman yang ditampilkan.',
      'contenedores.maquina_plazo': 'Operasi mesin Podman terlalu lama dan dihentikan.',
      'contenedores.maquina_cancelada': 'Operasi mesin Podman dibatalkan.',
      'compartir.ftp_subir_archivo': 'Untuk mengizinkan unggahan, bagikan folder (bukan file).',
      'compartir.destino_sitio':
        'Folder situs atau proyek (atau apa pun di dalamnya) tidak dapat dipakai untuk menerima file: pilih yang lain.',
      'ia.ollama_ajeno':
        'Nyalakan Ollama milik WolfCore Dev untuk mengunduh atau menghapus model: Ollama ini dikelola program lain.',
      'compartir.ocupado': 'Sesuatu sedang dibagikan: hentikan dulu pembagiannya.',
      'compartir.ruta_invalida': 'Pilih folder atau berkas yang ada.',
      'compartir.duracion_invalida': 'Pilih 15 menit, 1 jam, 24 jam, atau 7 hari.',
      'compartir.proveedor_invalido':
        'Terowongan itu tidak didukung: gunakan Cloudflare atau ngrok.',
      'compartir.raiz_unidad': 'Akar drive tidak dibagikan. Pilih folder di dalamnya.',
      'compartir.carpeta_usuario':
        'Seluruh folder pribadi (atau folder yang memuatnya) tidak dibagikan. Pilih subfolder.',
      'compartir.carpeta_datos': 'Folder data WolfCore Dev tidak dibagikan.',
      'compartir.sitio_datos_reales':
        'Situs dengan data nyata (atau apa pun di dalamnya) tidak dibagikan.',
      'compartir.carpeta_secretos':
        'Folder itu berisi kunci (.ssh, .aws, .git…) dan tidak dibagikan.',
      'compartir.carpeta_sistema': 'Folder sistem tidak dibagikan.',
      'compartir.archivo_sensible':
        'Berkas itu tampaknya berisi rahasia atau data nyata dan tidak dibagikan.',
      'compartir.carpeta_perfil':
        'Data program milik pengguna (AppData, .claude, .config…) tidak dibagikan.',
      'compartir.archivo_grande':
        'Berkas itu terlalu besar untuk diperiksa dan bukan berkas media atau paket: tidak dibagikan.',
      'compartir.tunel_sin_url':
        'Terowongan tidak memberikan alamatnya dalam {segundos} dtk. Coba lagi.',
      'compartir.tunel_cerrado': 'Terowongan tertutup sebelum selesai dibuka.',
      'compartir.fallo': 'Tidak dapat dibagikan.',
      'inspector.puerto_invalido':
        'Pilih port antara {min} dan 65535, atau kosongkan untuk memakai port yang bebas.',
      'inspector.puerto_ocupado': 'Port {puerto} sudah dipakai. Pilih yang lain atau kosongkan.',
      'inspector.inactivo': 'Inspektor tidak sedang mendengarkan. Tekan “Mulai” terlebih dahulu.',
      'inspector.peticion_no_existe':
        'Permintaan itu sudah tidak ada: sudah dibersihkan atau dibuang karena batas memori.',
      'inspector.respuesta_invalida':
        'Respons tidak valid ({campo}). Periksa kode (200-599), header, dan body (hingga 64 KB).',
      'inspector.metodo_no_reenviable': 'Metode {metodo} tidak dapat dikirim ulang.',
      'inspector.cuerpo_no_reenviable':
        'Body terpotong atau biner: tidak dapat dikirim ulang apa adanya.',
      'inspector.confirmacion_requerida':
        'Membuka inspektor ke internet harus dikonfirmasi di jendela. Tidak ada yang dibuka.',
      'inspector.secreto_invalido': 'Tempel secret webhook (1 sampai 1024 karakter).',
      'inspector.fallo': 'Tindakan inspektor tidak dapat diselesaikan.',
      'disco.raiz_invalida': 'Pilih folder atau drive yang ada dan dapat dibaca.',
      'disco.cancelado': 'Analisis dibatalkan.',
      'info.ruta_invalida': 'Jalur tidak valid: harus absolut dan lokal.',
      'info.no_existe': 'File atau folder tidak ada.',
      'info.sin_ruta':
        'Item ini bukan file di disk (misalnya lampiran atau sesuatu di dalam zip): simpan dahulu ke sebuah folder.',
      'info.enlace': 'Ini adalah tautan: silakan pilih file atau folder tujuannya.',
      'info.hash_grande': 'Ukuran file melebihi {maximo} MB: hash tidak dihitung.',
      'disco.plazo': 'Analisis memakan waktu lebih dari {minutos} menit dan dibatalkan.',
      'disco.memoria': 'Analisis membutuhkan terlalu banyak memori (lebih dari {maximo}).',
      'disco.ocupado': 'Sebuah analisis sedang berjalan: batalkan atau tunggu.',
      'disco.caducado': 'Analisis itu tidak tersedia lagi: analisis ulang.',
      'disco.entrada_invalida': 'Folder itu sudah tidak ada atau berubah: analisis ulang.',
      'disco.fallo': 'Analisis gagal.',
      'reverb.no_laravel': 'Reverb hanya tersedia di proyek Laravel.',
      'reverb.no_confiado': p12Id.codigos['reverb.no_confiado'],
      'reverb.sin_paquete':
        'Paket laravel/reverb tidak ada: pasang dengan composer require laravel/reverb.',
      'reverb.sin_confirmar': 'Konfirmasikan bahwa Anda ingin menyalakan Reverb.',
      'reverb.sin_activar': 'Nyalakan Reverb di proyek terlebih dahulu.',
      'env.meilisearch_no_disponible': 'Meilisearch belum terpasang: pasang di Layanan.',
      'env.redis_no_disponible': 'Redis belum terpasang: pasang di Layanan.',
      'bd.lentas_confirmar':
        'Mengubah pencatatan kueri lambat memengaruhi seluruh server: harus dikonfirmasi. Tidak ada yang diubah.',
      'bd.lentas_umbral_invalido': 'Waktu harus antara 0,1 dan 60 detik.',
      'bd.lentas_motor_no_soportado':
        'Kueri lambat hanya dapat diubah pada MySQL, MariaDB, dan PostgreSQL yang dikelola WolfCore Dev.',
      'bd.lentas_literal_no_permitido':
        'SQL tidak ditampilkan beserta nilainya: basis data berisi data nyata atau kueri tidak dapat dikaitkan dengan basis data yang dikenal.',
      'bd.lentas_entrada_no_existe': 'Kueri itu tidak ada lagi di log. Baca ulang.',
      'bd.lentas_fallo':
        'Log kueri lambat tidak dapat dibaca atau diubah. Periksa apakah server berjalan.',
      'bd.registro_confirmar':
        'Log kueri memengaruhi seluruh server: harus dikonfirmasi. Tidak ada yang diubah.',
      'bd.registro_motor_no_soportado': 'Log kueri tersedia untuk MySQL, MariaDB, dan PostgreSQL.',
      'bd.registro_no_gestionada':
        'Hanya dapat dipakai pada server yang dikelola WolfCore Dev: pada server eksternal, ini akan mengubah pengaturan program lain.',
      'bd.registro_minutos_invalidos': 'Mati otomatis harus antara {min} dan {max} menit.',
      'bd.registro_fallo':
        'Log kueri tidak dapat dibaca atau diubah. Pastikan server sedang berjalan.',
      'bd.explorador_motor_no_soportado': 'Penjelajah data untuk MySQL, MariaDB, dan PostgreSQL.',
      'bd.explorador_base_no_existe': 'Basis data tidak ada di server itu.',
      'bd.explorador_tabla_no_valida': 'Pilih tabel untuk dijelajahi.',
      'bd.explorador_tabla_no_existe': 'Tabel tidak ada di basis data itu.',
      'bd.explorador_filtro_no_valido': 'Filter atau urutan tidak valid.',
      'bd.explorador_sql_vacio': 'Tulis kueri.',
      'bd.explorador_una_sentencia': 'Jalankan satu pernyataan per penulisan.',
      'bd.explorador_solo_lectura':
        'Mode baca hanya mengizinkan kueri (SELECT, WITH, SHOW, DESCRIBE, EXPLAIN, TABLE, atau VALUES). Gunakan mode tulis untuk mengubah data.',
      'bd.lector_no_disponible':
        'Tidak dapat membuka mode baca: pengguna hanya-baca tidak tersedia.',
      'bd.pgadmin_no_disponible': 'pgAdmin tidak bisa dibuka dari sini.',
      'bd.pgadmin_no_reparado':
        'pgAdmin tidak dapat diperbaiki. Jika sedang terbuka, tutup lalu coba lagi.',
      'bd.pgadmin_clave_perdida':
        'Kata sandi pgAdmin hilang. Gunakan «Setel ulang pgAdmin» untuk memulai lagi.',
      'bd.pgadmin_restablecer_innecesario':
        'pgAdmin hanya dapat disetel ulang saat kata sandi hilang.',
      'herramienta.dbeaver_no_disponible': 'DBeaver tidak dapat dibuka dari sini.',
      'bd.esquema_base_no_existe': 'Basis data itu tidak ada di server tersebut.',
      'bd.esquema_motor_no_soportado':
        'Penampil skema ditujukan untuk MySQL, MariaDB, dan PostgreSQL.',
      'bd.esquema_lectura_fallo':
        'Skema basis data tidak dapat dibaca. Periksa apakah server berjalan.',
      'captura.atajo_invalido':
        'Pintasan itu tidak valid: gunakan Ctrl, Alt, Shift, atau Super dengan huruf, angka, atau tombol F.',
      'captura.atajo_no_permitido':
        'Pintasan itu tidak diizinkan: gunakan Ctrl atau Super dengan pengubah lain (Ctrl+Alt tanpa Shift adalah AltGr dan mengganggu pengetikan @) dan hindari pintasan umum seperti Ctrl+C atau Alt+F4.',
      'captura.atajo_ocupado': 'Pintasan {atajo} sudah dipakai program lain.',
      'captura.no_disponible': 'Tangkapan layar tidak tersedia di komputer ini.',
      'captura.permiso_denegado': 'Izin perekaman layar belum diberikan.',
      'captura.sin_imagen': 'Tidak ada gambar untuk ditangkap.',
      'captura.imagen_invalida': 'Gambar tangkapan tidak valid.',
      'disco.sin_confirmar': 'Konfirmasikan pembersihan di dialog sebelum melanjutkan.',
      'disco.categoria_invalida': 'Kategori pembersihan itu tidak ada.',
      'disco.ruta_vetada':
        'Kategori menyentuh jalur yang dilindungi (data, cadangan, proyek, atau FlyEnv); tidak ada yang dibersihkan.',
      'disco.sin_analisis':
        'Analisis ulang sebelum membersihkan: analisis kedaluwarsa atau tidak ada.',
      'disco.ocupada': 'Sebuah analisis atau pembersihan sedang berjalan.',
      'disco.sin_registro': 'Log pembersihan tidak dapat dibuat; tidak ada yang dihapus.',
      'apps.sin_confirmar': 'Konfirmasikan penghapusan di dialog sebelum melanjutkan.',
      'apps.id_invalido': 'Aplikasi itu tidak ada dalam daftar yang bisa dihapus.',
      'dns.sin_confirmar': 'Konfirmasi perubahan DNS di dialog sebelum melanjutkan.',
      'dns.id_invalido': 'Koneksi jaringan itu tidak valid.',
      'dns.proveedor_invalido': 'Penyedia DNS itu tidak tersedia.',
      'editor.sin_confirmar': 'Konfirmasikan penyimpanan sebelum melanjutkan.',
      'editor.confirmacion_reforzada':
        'Berkas ini tampaknya berisi rahasia atau milik situs dengan data nyata: konfirmasikan dengan pemeriksaan tambahan untuk menyimpannya.',
      'editor.ruta_invalida': 'Jalur berkas tidak valid.',
      'editor.no_existe': 'Berkas tidak ada.',
      'editor.no_regular': 'Hanya berkas biasa yang dapat diedit.',
      'editor.ruta_vetada':
        'Berkas itu berada di dalam folder data WolfCore Dev: tidak dapat dibuka atau disimpan dari editor.',
      'editor.archivo_env': 'Berkas .env dikelola dari variabel proyek, bukan dari editor.',
      'editor.demasiado_grande': 'Berkas terlalu besar untuk editor (maksimal {maximo}).',
      'editor.binario': 'Berkas bukan teks (biner): tidak dapat diedit di sini.',
      'editor.codificacion': 'Berkas bukan UTF-8: editor tidak membukanya agar tidak merusaknya.',
      'editor.no_abierto': 'Berkas itu tidak dibuka di editor (atau versinya berubah): buka ulang.',
      'editor.eol_mixto': 'Berkas mencampur akhir baris: konfirmasikan penormalan untuk menyimpan.',
      'editor.contenido_invalido': 'Isi bukan teks yang valid.',
      'editor.huella_invalida': 'Sidik jari berkas yang terbuka hilang: buka ulang.',
      'editor.archivo_cambiado':
        'Berkas berubah di luar editor sejak dibuka. Muat ulang atau konfirmasikan penimpaan.',
      'editor.copia_fallo':
        'Salinan cadangan tidak dapat dibuat ({codigo}); tidak ada yang disimpan.',
      'editor.lectura_fallo': 'Berkas tidak dapat dibaca ({codigo}).',
      'editor.escritura_fallo':
        'Berkas tidak dapat disimpan ({codigo}). Berkas asli tidak disentuh.',
      'doctor.reparacion_tiempo':
        'Izin administrator tidak dijawab tepat waktu: tidak ada yang diubah.',
      'memoria.sin_confirmar': 'Konfirmasikan tindakan di dialog sebelum melanjutkan.',
      'memoria.modo_invalido': 'Tingkat pembebasan itu tidak ada.',
      'memoria.no_disponible':
        'Pembebasan memori tidak tersedia di sini atau tidak dapat membaca sistem.',
      'conversor.ocupado':
        'Sebuah konversi sedang berjalan dan satu lagi menunggu: tunggu hingga selesai.',
      'doctor.firewall_reglas_acotadas':
        'Ada {cantidad} aturan untuk program WolfCore Dev yang dibatasi ke jaringan lokal (hanya profil pribadi, subnet lokal, dan port tertentu), seperti yang direkomendasikan aplikasi sendiri untuk berbagi situs. Aturan ini hanya ditampilkan: tidak dihapus dari sini.',
      'doctor.firewall_almacen_inseguro':
        'Salinan aturan yang dilindungi tidak dapat dipercaya (izin atau isinya berbeda dari yang ditampilkan): tidak ada aturan yang dibuat atau diubah.',
      'doctor.firewall_quitadas':
        'WolfCore Dev sebelumnya menghapus {cantidad} aturan firewall dan menyimpan salinannya: Anda dapat membuatnya kembali jika perlu.',
      'doctor.firewall_parcial':
        'Beberapa aturan dihapus, tetapi yang lain tidak: berubah sejak daftar ditampilkan, bukan milik WolfCore Dev, atau Windows tidak mengizinkannya dihapus. Periksa daftarnya.',
      'doctor.firewall_sin_cambios':
        'Tidak ada aturan yang diubah: tidak lagi sesuai dengan yang ditampilkan, atau tidak dapat diubah.',
      'doctor.firewall_registro_fallido':
        'Salinan aturan tidak dapat disimpan ke kunci registri terlindungi HKLM\\SOFTWARE\\WolfCoreDev\\Cortafuegos: tidak ada yang diubah.',
      'catalogo.paquete_invalido':
        'Paket yang diunduh tidak aman (jalur di luar folder, tautan, atau ukuran berlebihan).',
      'catalogo.extraccion_fallo': 'Paket .7z yang diunduh tidak dapat dibaca atau diekstrak.',
      'runtimes.falta_runtime': '{nombre} belum terpasang untuk proyek ini: pasang dari Layanan.',
      'runtimes.falta_jdk': 'Tidak ada JDK terpasang untuk proyek ini: pasang Java dari Layanan.',
      'runtimes.instalacion_incompleta':
        'Pemasangan {nombre} tidak lengkap: pasang ulang dari Layanan.',
      'procesos.escucha_publica':
        'Proses mendengarkan di {direccion}:{puerto} ({programa}), terbuka ke jaringan. Proses dihentikan: hanya boleh mendengarkan di 127.0.0.1.',
      'procesos.escucha_publica_livereload':
        'Proses mendengarkan di {direccion}:{puerto} ({programa}), terbuka ke jaringan. Proses dihentikan: hanya boleh mendengarkan di 127.0.0.1. Ini adalah LiveReload Spring DevTools: matikan dengan spring.devtools.livereload.enabled=false.',
      'procesos.escucha_publica_inspector':
        'Proses mendengarkan di {direccion}:{puerto} ({programa}), terbuka ke jaringan. Proses dihentikan: hanya boleh mendengarkan di 127.0.0.1. Ini adalah inspektur Node: gunakan --inspect=127.0.0.1.',
    },
  },
  inicio: {
    tiles: {
      hostsSinRegistrar: (n: number) => (n > 0 ? 'domain belum terdaftar' : ''),
    },
    servicios: { irA: (nombre) => `Buka layanan ${nombre}` },
    tuneles: { irA: (nombre) => `Buka proyek ${nombre}` },
  },
  servicios: {
    estadoConProceso: (estado: string, pid: number) => `${estado} (proses ${pid})`,
    sinParaEncenderTodo:
      'Tidak ada yang tertunda: Nginx, PHP, dan database proyek Anda sudah menyala atau belum terpasang. Layanan lain dinyalakan dengan tombol “Nyalakan” masing-masing.',
    franjaExternos: {
      texto: 'Anda belum memasang server web atau PHP. Mesin eksternal terdeteksi secara otomatis.',
      accion: 'Pasang Nginx dan PHP',
    },
    externos: {
      titulo: 'Terdeteksi di komputer Anda',
      ayuda: 'Program lain yang mengelolanya; WolfCore Dev hanya menampilkannya.',
    },
    borrarDatos: { que: { meilisearch: 'semua indeks Meilisearch' } },
    ftp: {
      redLocalAyuda:
        'Saat mati, hanya komputer ini yang dapat tersambung (127.0.0.1). Setiap proyek mengaktifkan aksesnya di Proyek.',
      compartir: {
        enlace: 'Bagikan folder atau berkas…',
        ayuda:
          'FTP tidak dibagikan melalui terowongan: tidak terenkripsi dan terowongan hanya membawa HTTP. Untuk memublikasikan sesuatu di internet gunakan “Bagikan folder atau berkas” (HTTP, hanya baca); FTP tetap di jaringan lokal.',
      },
    },
    datosConexion: 'Detail koneksi',
    avisoPanel:
      'Panel menyimpan di browser ini kunci yang Anda tempelkan. Gunakan jendela pribadi atau hapus data situs setelah selesai, dan jangan gunakan di browser bersama.',
    abrirPanel: 'Buka panel web',
    grupos: {
      complementos: 'Pelengkap',
    },
    gruposAyuda: {
      complementos: 'Program pendamping layanan Anda: FTP dan alat pengelola basis data.',
    },
  },
  bd: {
    pgvector: {
      ayuda:
        'pgvector memungkinkan Anda menyimpan dan mencari "vektor" (daftar angka yang mewakili makna teks atau gambar), berguna untuk pencarian berbasis AI. Di PostgreSQL, ekstensi ini diaktifkan per basis data karena setiap basis data memiliki ekstensinya sendiri.',
      variasBoton: 'Aktifkan di beberapa basis data',
      variasTitulo: 'Aktifkan pgvector di beberapa basis data',
      variasTexto:
        'Pilih basis data pada instans ini yang akan diberi ekstensi. Basis data yang sudah memilikinya tidak berubah.',
      truncado:
        'Hanya 200 basis data pertama yang ditampilkan: jumlahnya melebihi yang muat dalam satu operasi.',
      variasVacio: 'Instans ini belum memiliki basis data.',
      seleccionarTodas: 'Pilih semua',
      quitarSeleccion: 'Hapus pilihan',
      yaLaTiene: 'Sudah aktif',
      datosReales: 'Data nyata',
      variasConfirmarTitulo: 'Konfirmasi pengaktifan',
      variasConfirmarTexto: (n: number) =>
        `Ekstensi pgvector akan dibuat di basis data yang dipilih (${n}). Tidak ada data yang dihapus atau diubah.`,
      variasActivar: (n: number) => `Aktifkan di basis data terpilih (${n})`,
      informeTitulo: 'Hasil per basis data',
      estados: {
        activada: 'Diaktifkan',
        yaEstaba: 'Sudah aktif sebelumnya',
        error: 'Galat',
        quitada: 'Dihapus',
        requiereAviso: 'Tidak diubah: data nyata',
      },
      motivos: {
        dependencias: 'Ada objek yang menggunakan ekstensi',
        sistema: 'Ini basis data sistem',
        nombreNoValido:
          'Namanya tidak valid untuk WolfCore Dev (hanya huruf kecil, angka, dan garis bawah)',
        sinPgvector: 'pgvector belum terpasang',
        noExiste: 'Basis data sudah tidak ada',
        permiso: 'Izin ditolak',
        conexion: 'Koneksi ke PostgreSQL terputus',
        enUso: 'Basis data sedang digunakan',
        otro: 'PostgreSQL menolak operasi',
      },
      realesTexto: (n: number) =>
        `Dari basis data yang dipilih, ${n} berisi data nyata dan tidak diubah. Jika Anda ingin mengaktifkan pgvector di sana juga, konfirmasikan secara tegas. Ekstensi tidak menghapus data, tetapi sebaiknya siapkan cadangan terbaru.`,
      realesBoton: 'Aktifkan juga di basis data berdata nyata',
      cerrar: 'Tutup',
      plantilla: {
        titulo: 'Basis data baru',
        explicacion:
          'Membuat ekstensi di template1, templat PostgreSQL: basis data yang dibuat setelahnya akan memilikinya; yang sudah ada tidak berubah.',
        estadoSi: 'Aktif: basis data baru akan memiliki pgvector',
        noSePudo: 'Tidak dapat diperiksa',
        estadoNo: 'Tidak aktif: basis data baru tidak memiliki pgvector',
        activar: 'Aktifkan juga di basis data baru',
        quitar: 'Hapus dari basis data baru',
        confirmarActivarTitulo: 'Aktifkan pgvector di basis data baru',
        confirmarActivarTexto:
          'Ekstensi akan dibuat di template1. Basis data yang Anda buat mulai sekarang akan memilikinya; yang sudah ada tidak berubah. Anda dapat menghapusnya kapan saja.',
        confirmarQuitarTitulo: 'Hapus pgvector dari basis data baru',
        confirmarQuitarTexto:
          'Ekstensi akan dihapus dari template1. Basis data baru tidak akan memilikinya lagi; yang sudah menggunakannya tidak berubah.',
        activadaOk: 'pgvector diaktifkan di basis data baru',
        quitadaOk: 'pgvector dihapus dari basis data baru',
        yaEstaba: 'Tidak ada perubahan: sudah demikian',
      },
      errorBases: 'Status basis data tidak dapat dibaca',
    },
    dialogoConexion: {
      tituloServicio: 'Koneksi ke Meilisearch',
      notaMeilisearch:
        'Untuk memakainya di proyek: Variabel (.env) → Tambah blok → Meilisearch. Pratinjau dengan kunci tersamarkan ditampilkan dan konfirmasi diperlukan. Kunci ini hanya milik komputer ini.',
    },
  },
  instalar: {
    catalogoFijo: 'Luring: daftar bawaan WolfCore Dev; versi baru mungkin belum ada.',
    catalogoCache: (h: number) =>
      h < 1
        ? 'Luring: daftar disimpan kurang dari 1 jam lalu; versi baru mungkin belum ada.'
        : `Luring: daftar disimpan ${h} jam lalu; versi baru mungkin belum ada.`,
    ngrokCuenta: {
      titulo: 'Hubungkan akun ngrok Anda',
      intro: 'ngrok memerlukan authtoken akun Anda untuk membuka tunnel.',
      paso1: 'Masuk ke dasbor ngrok dan salin authtoken Anda.',
      abrirPanel: 'Buka dasbor ngrok',
      paso2: 'Tempel ke kolom ini.',
      etiqueta: 'Authtoken ngrok',
      marcador: 'Tempel authtoken di sini',
      paso3: 'Simpan: authtoken disimpan terenkripsi di komputer ini.',
      guardar: 'Simpan authtoken',
      borrar: 'Hapus authtoken',
      guardado: (f) => `Authtoken tersimpan (berakhir dengan ${f}).`,
      sinGuardar: 'Belum ada authtoken yang tersimpan.',
      nota: 'WolfCore Dev menyerahkannya ke ngrok hanya melalui variabel lingkungan NGROK_AUTHTOKEN pada proses tunnel, bersama konfigurasi tersendiri di dalam folder data Anda. WolfCore Dev tidak pernah menulis ke ngrok.yml milik pengguna Anda dan tidak menggunakan baris perintah.',
    },
    servicios: {
      ngrok: { nombre: 'ngrok', detalle: 'Tunnel publik dengan akun Anda (ngrok)' },
      meilisearch: {
        nombre: 'Meilisearch',
        detalle: 'Pencarian untuk Laravel Scout (github.com/meilisearch)',
      },
    },
  },
  sitios: {
    tipos: {
      rails: 'Rails (port lokal)',
      springboot: 'Spring Boot (port lokal)',
      aspnet: 'ASP.NET Core (port lokal)',
      go: 'Go (port lokal)',
      rust: 'Rust (port lokal)',
      bun: 'Bun (port lokal)',
      deno: 'Deno (port lokal)',
    },
    tiposCortos: {
      rails: 'Rails',
      springboot: 'Spring Boot',
      aspnet: 'ASP.NET',
      go: 'Go',
      rust: 'Rust',
      bun: 'Bun',
      deno: 'Deno',
    },
  },
  tunel: {
    tokenCambiar: 'Ubah',
    tokenGuardadoOk: 'Token disimpan di komputer ini (terenkripsi).',
    guardarSinToken: 'Token belum ada: tempel token untuk dapat menyimpan.',
    guardarSinCuenta: 'Hubungkan akun Cloudflare Anda untuk dapat menyimpan.',
    sinAtar: 'Tidak terikat',
    sinAtarAyuda:
      'Terowongan ini tidak dapat diikat ke penutupan WolfCore Dev: jika aplikasi mogok, terowongan bisa tetap terbuka. Terowongan akan ditutup otomatis saat aplikasi dibuka lagi.',
    ngrokAyuda:
      'Pasang ngrok dari Layanan (unduhan resmi dengan checksum SHA-256 yang telah diverifikasi) atau gunakan ngrok yang sudah ada di komputer ini. Authtoken juga disimpan di sana, pada «Hubungkan akun ngrok Anda». Konfigurasi globalnya tidak diubah.',
    sinConfianza: p12Id.confianza.tunel,
  },
  tuneles: {
    compartido: {
      titulo: 'Folder atau berkas yang sedang dibagikan',
      dejar: 'Berhenti berbagi',
    },
    manuales: 'Terowongan manual: folder dan FTP…',
    manualesAyuda:
      'Panduan langkah demi langkah dengan cloudflared dan ngrok, beserta peringatan FTP dan TCP.',
    dominiosAyuda: 'Ikhtisar domain dan subdomain dari semua proyek Anda.',
    irAProyectos: 'Buka Proyek',
    compartir: {
      enlace: 'Bagikan folder atau berkas…',
      ayuda: 'Memublikasikan folder atau satu berkas (hanya baca), tanpa memerlukan situs.',
    },
  },
  reverb: {
    titulo: 'Reverb',
    modificado:
      'Proses Reverb proyek ini tidak memiliki perintah WolfCore Dev (host, program, atau port lain). Menyalakannya menggantinya dengan yang standar, yang hanya mendengarkan di 127.0.0.1.',
    ayuda: 'Laravel WebSockets, hanya di 127.0.0.1.',
    puerto: (p) => 'Port {p}'.replace('{p}', String(p)),
    interruptor: (dominio) => 'Nyalakan atau matikan Reverb untuk {d}'.replace('{d}', dominio),
    activarTitulo: 'Nyalakan Reverb?',
    activarTexto: (dominio) =>
      '“php artisan reverb:start” akan berjalan di {d}, mendengarkan hanya di 127.0.0.1 pada port yang bebas. Kode proyek berjalan dengan PHP-nya sendiri.'.replace(
        '{d}',
        dominio,
      ),
    desactivarTitulo: 'Matikan Reverb?',
    desactivarTexto:
      'Proses dihentikan dan dihapus dari proyek. Variabel REVERB_* di .env tidak disentuh.',
    activar: 'Nyalakan',
    desactivar: 'Matikan',
    proponer: 'Sarankan variabel REVERB_*',
    tituloError: 'Reverb',
    estados: { apagado: 'Berhenti', iniciando: 'Memulai', encendido: 'Berjalan', error: 'Gagal' },
  },
  ftpSitio: {
    compartirNota:
      'FTP hanya untuk jaringan lokal: tidak dibagikan melalui terowongan internet karena mengirim kata sandi dan berkas tanpa enkripsi.',
    compartirIr: 'Bagikan folder atau berkas dengan tautan sementara',
  },
  ia: {
    plantillas: {
      abrirArchivo: 'Buka berkas .json…',
      oPegar: 'Atau tempel teks dari berkas yang diekspor:',
      guardadoArchivo: (n: number) => `Templat disimpan ke berkas (${n}), tanpa kunci.`,
      vistaPrevia: (n: number) => `${n} penyedia akan ditambahkan, tanpa kunci:`,
      yaExiste: 'Sudah ada penyedia dengan nama ini: beri nama lain untuk mengimpornya.',
      nuevoNombre: (nombre: string) => `Nama baru untuk "${nombre}"`,
      exportar: 'Ekspor templat',
      importar: 'Impor templat',
      exportado: (n: number) => `Templat disalin (${n}), tanpa kunci.`,
      titulo: 'Impor templat penyedia',
      pegar: 'Tempel teks yang diekspor di sini',
      revisar: 'Tinjau',
      sinClaves:
        'Templat tidak membawa kunci: tiap penyedia akan meminta kuncinya sendiri. Jika berkas berisi hal aneh (kunci, alamat tidak aman), seluruhnya ditolak.',
      importarN: (n: number) => `Impor ${n}`,
      importado: (n: number) => `${n} diimpor (tanpa kunci: tambahkan kunci masing-masing).`,
    },
    dialogo: {
      nombreObligatorio: 'Ketik nama untuk penyedia.',
      urlInvalida:
        'Alamat harus diawali https://. Hanya http://127.0.0.1 (komputer Anda sendiri) yang boleh tanpa enkripsi, tanpa pengguna, spasi, atau parameter.',
      claveLarga:
        'Kunci terlalu panjang (maksimal 512 karakter): pastikan yang ditempel hanya kuncinya.',
      claveMalFormada: 'Kunci tidak boleh berisi spasi, pemisah baris, atau huruf beraksen.',
      avanzado: 'Lanjutan',
    },
    pestanas: { etiqueta: 'Bagian AI', agentes: 'Agen', nube: 'Cloud', local: 'Model lokal' },
    guia: {
      titulo: 'Panduan singkat: AI di cloud',
      queEs:
        'Penyedia cloud adalah perusahaan yang menjalankan model AI di servernya. Anda memakainya lewat internet dengan akun Anda sendiri, bukan memasang modelnya di komputer ini.',
      apiKey:
        'API key adalah kata sandi panjang yang diberikan penyedia. WolfCore Dev menyimpannya terenkripsi di komputer ini, tidak pernah menulisnya ke berkas konfigurasi, dan tidak menampilkannya lagi.',
      plantilla: 'Gunakan templat ini',
      openrouter:
        'Satu akun dan satu kunci untuk banyak model dari berbagai perusahaan; sebagian gratis. Praktis untuk mencoba beberapa.',
      nvidia:
        'Katalog build.nvidia.com dengan antarmuka yang kompatibel dengan OpenAI (https://integrate.api.nvidia.com/v1). Kuncinya diminta di situs tersebut.',
      omniroute:
        'Gateway yang berjalan di komputer Anda sendiri (paket npm “omniroute”, lisensi MIT) dan membagi permintaan ke beberapa penyedia dari satu alamat lokal: http://127.0.0.1:20128/v1.',
      comprobando: 'Memeriksa OmniRoute…',
      instalado: 'Terpasang (versi {version}).',
      instaladoSinVersion: 'Terpasang.',
      noInstalado:
        'Tidak ditemukan terpasang. WolfCore Dev dapat memasangnya untuk Anda dengan perintah ini:',
      comprobar: 'Periksa lagi',
      anadir: 'Tambahkan OmniRoute sebagai penyedia',
      anadido: 'OmniRoute sudah ada di daftar penyedia Anda.',
      anadidoOk:
        'OmniRoute ditambahkan. Kunci aksesnya belum ada: buat di dasbor OmniRoute dan tempel saat mengedit penyedia.',
      cuandoTitulo: 'Mana yang cocok untuk saya?',
      cuandoOpcion: 'Opsi',
      cuandoSi: 'Cocok untuk Anda jika…',
      cuandoLocalNombre: 'Model lokal',
      cuandoFilas: {
        gemini: 'Anda ingin mulai gratis, tanpa kartu, dengan model Google (AI Studio).',
        groq: 'Anda ingin paket gratis untuk model terbuka seperti gpt-oss-120b.',
        openrouter:
          'Anda ingin mencoba banyak model dari berbagai perusahaan dengan satu akun dan satu kunci; yang bertanda «:free» tidak berbayar.',
        mistral:
          'Anda ingin model Mistral dan bersedia membayar: API-nya tidak lagi bisa dipakai gratis.',
        cerebras:
          'Anda ingin mencoba model terbuka besar seperti gpt-oss-120b dengan kredit 5 USD; metode pembayaran diminta.',
        huggingface:
          'Anda sudah memakai Hugging Face dan ingin modelnya, dengan bayar per pemakaian atau kredit bulanan akun PRO.',
        cloudflare: 'Anda ingin kuota harian gratis (10.000 neuron per hari) tanpa bayar di awal.',
        nvidia: 'Anda sudah punya akun NVIDIA atau ingin modelnya; akses untuk uji coba gratis.',
        omniroute:
          'Anda memakai beberapa penyedia atau kuota gratis dan ingin satu alamat lokal untuk semuanya.',
        local:
          'Anda tidak ingin apa pun keluar dari komputer atau memilih tidak bergantung pada internet dan kuota: gunakan Ollama atau LM Studio, di tab lain.',
      },
      omni: {
        paso1: '1. Instal',
        paso2: '2. Mulai',
        paso3: '3. Buat kunci di panelnya',
        paso4: '4. Tambahkan sebagai penyedia',
        iniciar: 'Mulai OmniRoute',
        iniciarAyuda:
          'WolfCore Dev menjalankannya di latar belakang hanya di 127.0.0.1 (tidak terlihat dari komputer lain) dan menghentikannya saat aplikasi ditutup.',
        arrancando: 'Memulai OmniRoute… Pertama kali bisa memakan waktu hingga satu menit.',
        detener: 'Hentikan',
        gestionado: 'Berjalan: dimulai oleh WolfCore Dev di {host}:{puerto}.',
        ajeno:
          'Ada sesuatu yang merespons di {host}:{puerto} dan tidak dimulai oleh WolfCore Dev (tidak bisa dihentikan dari sini). Jika itu OmniRoute Anda, lanjutkan ke langkah 3.',
        terminal: 'Buka terminal dengan perintahnya',
        comandoAyuda: 'Atau mulai sendiri di terminal (tombol ini sudah mengikatnya ke 127.0.0.1):',
        errorProceso: 'OmniRoute berhenti saat dimulai. Periksa baris terakhir lognya.',
        registro: 'Log OmniRoute (baris terakhir)',
        sinAtar: 'Tidak bisa dikaitkan dengan penutupan WolfCore Dev: hentikan sebelum keluar.',
        panel: 'Buka panel OmniRoute',
        panelAyuda:
          'Di panel, buka “Endpoints”, buat kunci API, lalu salin. Pertama kali Anda akan diminta membuat kata sandi akses.',
        clave: 'Kunci API OmniRoute',
        claveAyuda:
          'Wajib: tempel kunci yang Anda buat di panel OmniRoute. Kunci disimpan terenkripsi di komputer ini, seperti kunci lainnya, dan tidak ditampilkan lagi.',
        anadirProbar: 'Tambahkan dan uji koneksi',
        guardarProbar: 'Simpan kunci dan uji',
        sigueSinResponder: 'Diperiksa: masih tidak merespons di {host}:{puerto}.',
        responde: 'Diperiksa: ada sesuatu yang merespons di {host}:{puerto}.',
        claveAuto:
          'Biarkan kosong untuk memakai kunci yang dibuat WolfCore Dev, atau tempel kunci lain yang dibuat di panel. Kunci disimpan terenkripsi dan tidak ditampilkan lagi.',
        claveWolf:
          'WolfCore Dev menjalankannya dengan kunci wajib: membuat kunci sendiri, menyimpannya terenkripsi di komputer ini, dan memasangnya sendiri di penyedia. Anda tidak perlu membuat kunci lain di panel.',
        ajenoSinControl:
          'Berjalan di luar kendali WolfCore; jika tidak mewajibkan kunci, program apa pun di komputer Anda dapat memakainya.',
      },
      documentacion: 'Dokumentasi',
    },
    nube: {
      agregarAyuda:
        'Mendaftarkan layanan AI cloud dengan kunci Anda sendiri. Panduan di atas membuka formulir yang sama dengan isian awal; gunakan tombol ini untuk layanan yang tidak ada di sana.',
    },
  },
  iaProyecto: {
    hostPrivado:
      'URL dasar mengarah ke komputer di jaringan lokal Anda atau ke alamat link-local: kunci Anda akan dikirim ke komputer itu. Konfirmasikan bahwa itu milik Anda dan tepercaya.',
    pestanas: {
      uso: 'Penggunaan',
      combos: 'Kombo',
      reglas: 'Aturan',
    },
    reglas: {
      editarAyuda:
        'Di sini Anda dapat mengubah sisa berkas. Blok WolfCore Dev (di antara penandanya) tidak dapat diedit: tetap apa adanya. Perubahan ditampilkan dan salinan bertanggal disimpan sebelum menulis.',
      estadoExiste: (kb: string) => `Ada · ${kb}`,
      estadoNuevo: 'Tidak ada: akan dibuat saat menyimpan',
      guardarCambios: 'Simpan perubahan',
      editorEtiqueta: 'Isi berkas',
      titulo: 'Aturan AI untuk proyek',
      proyecto: 'Proyek',
      archivo: 'Berkas',
      vistaPrevia: 'Lihat pratinjau',
      cambios: 'Perubahan',
      acciones: {
        borrar: 'Berkas akan dihapus: isinya hanya aturan WolfCore Dev.',
        crear: 'Berkas akan dibuat beserta blok.',
        agregar: 'Blok akan ditambahkan di akhir.',
        reemplazar: 'Blok yang ada akan diperbarui.',
        quitar: 'Blok akan dihapus.',
        sin_cambios: 'Tidak ada yang perlu diubah.',
      },
      copia: 'Sebelum menulis, salinan bertanggal dari berkas saat ini disimpan.',
      escribir: 'Tulis ke proyek',
      quitar: 'Hapus dari proyek',
      confirmarEscribir: (archivo: string) => `Tulis aturan ke ${archivo}?`,
      confirmarQuitar: (archivo: string) => `Hapus blok WolfCore Dev dari ${archivo}?`,
      hecho: (archivo: string) => `${archivo} diperbarui.`,
      hechoCopia: 'Salinan berkas sebelumnya telah disimpan.',
      sinProyectos: 'Belum ada proyek.',
    },
    combos: {
      salud: {
        sinDatos: 'Belum diukur',
        sano: 'Merespons dengan baik',
        lento: 'Lambat',
        falla: 'Gagal',
        medir: 'Ukur',
        ayuda:
          'Diukur dengan daftar model (tidak mengirim apa pun milik Anda) dan pengujian kombo; hanya berlaku di sesi ini.',
      },
      titulo: 'Kombo AI',
      intro:
        'Kombo mengelompokkan satu penyedia, satu model, dan satu agen, dengan penyedia cadangan jika yang utama gagal. Kombo diterapkan sekaligus ke .env proyek. Kunci tidak disimpan di kombo dan tidak ditulis ke .env: kunci tetap berada di penyimpanan terenkripsi.',
      nuevo: 'Kombo baru',
      vacio: 'Belum ada kombo.',
      sinProveedores: 'Tambahkan penyedia terlebih dahulu di tab Cloud.',
      sinModelo: 'model penyedia',
      sinAgente: 'tanpa agen',
      proveedorBorrado: 'Penyedia dihapus',
      respaldosEtiqueta: 'Cadangan',
      editar: 'Ubah',
      borrar: 'Hapus',
      aplicar: 'Terapkan ke proyek',
      probar: 'Uji rantai',
      form: {
        estrategias: {
          prioridad: 'Prioritas',
          rapida: 'Tercepat',
          rotacion: 'Rotasi',
        },
        estrategia: 'Strategi',
        estrategiaAyuda:
          'Prioritas: sesuai urutan. Tercepat: mulai dari yang menjawab paling cepat (diukur dengan “Ukur” dan pengujian). Rotasi: mulai dari yang berbeda setiap kali.',
        plazo: 'Tunggu tiap penyedia (detik)',
        plazoAyuda:
          'Jika penyedia macet dan tidak menjawab dalam waktu itu, beralih ke berikutnya (3 sampai 60).',
        tituloNuevo: 'Kombo baru',
        tituloEditar: 'Ubah kombo',
        nombre: 'Nama',
        proveedor: 'Penyedia',
        modelo: 'Model',
        modeloAyuda: 'Kosong: model penyedia digunakan.',
        agente: 'Agen',
        respaldos: 'Penyedia cadangan',
        respaldosAyuda:
          'Dicoba berurutan jika yang sebelumnya gagal karena kuota, saldo, waktu habis, atau galat. Hanya satu percobaan per penyedia.',
      },
      borrarTitulo: (nombre: string) => `Hapus kombo "${nombre}"?`,
      borrarTexto: 'Hanya kombo yang dihapus; penyedia dan kuncinya tidak berubah.',
      aplicarDialogo: {
        quitaClave:
          'Blok AI saat ini di .env berisi kunci yang ditulis dengan "Gunakan di proyek". Menerapkan kombo menghapusnya dari .env (tetap ada di salinan bertanggal).',
        quitarClave: 'Hapus kunci dari .env',
        titulo: (nombre: string) => `Terapkan "${nombre}"`,
        proyecto: 'Proyek',
        bloque: 'Blok yang akan ditulis ke .env',
        existeEnv: '.env sudah ada: salinan bertanggal akan disimpan.',
        sinEnv: '.env akan dibuat.',
        conflictos: (claves: string) => `.env sudah mendefinisikan ${claves} dengan nilai lain.`,
        reemplazar: 'Ganti variabel tersebut',
        avisoClave: (proveedor: string) =>
          `Blok ini tidak menulis kunci ${proveedor}. Jika proyek Anda memerlukannya, gunakan "Gunakan di proyek" di tab Cloud, yang meminta konfirmasi Anda.`,
        escribir: 'Tulis ke .env',
        hecho: '.env diperbarui.',
        hechoCopia: 'Salinan .env sebelumnya telah disimpan.',
      },
      prueba: {
        titulo: 'Pesan uji',
        texto:
          'Pesan uji yang sangat singkat akan dikirim melalui rantai penyedia dan menggunakan token akun Anda. Tidak ada data proyek Anda yang dikirim.',
        enviar: 'Kirim',
        respondio: (nombre: string) => `${nombre} menjawab.`,
        respondioRespaldo: (nombre: string) => `Penyedia cadangan menjawab: ${nombre}.`,
        fallo: 'Tidak ada penyedia yang menjawab.',
        intentos: {
          ok: 'menjawab',
          limite: 'kuota habis',
          sin_saldo: 'saldo habis',
          plazo: 'tidak menjawab tepat waktu',
          sin_red: 'tidak ada koneksi',
          error: 'galat server',
          sin_clave: 'tidak ada kunci tersimpan',
          sin_modelo: 'tanpa model',
          tope: 'batas waktu tercapai',
        },
      },
    },
  },
  iaLocal: {
    progreso: {
      quedan: (t) => `sisa ${t}`,
      resumenTiempos: (total, manifiesto, descarga, verificacion, guardado) =>
        `Memakan ${total}: manifes ${manifiesto}, unduhan ${descarga}, verifikasi ${verificacion}, penyimpanan ${guardado}.`,
    },
    compat: {
      capacidades: {
        vision: 'Visi',
        herramientas: 'Alat',
        razonamiento: 'Penalaran',
        codigo: 'Kode',
        embeddings: 'Embedding',
        contextoLargo: 'Konteks panjang',
        aviso:
          'Kemampuan berasal dari tabel model yang dikenal; model yang tidak ada di dalamnya tidak menampilkan apa pun.',
      },
      etiquetas: {
        recomendado: 'Disarankan',
        liviano: 'Ringan',
        equilibrado: 'Seimbang',
        pesado: 'Berat',
        dificil: 'Sulit di komputer ini',
      },
      sugerenciaVram: 'Untuk komputer Anda: model hingga ≈{b}B, yang muat di memori kartu grafis.',
      sugerenciaRam: 'Untuk komputer Anda: model hingga ≈{b}B, yang berjalan di RAM.',
      sugerenciaPequena: 'Untuk komputer Anda: hanya model yang sangat kecil (di bawah 1B).',
      sugerenciaDesconocida:
        'Perangkat keras komputer Anda tidak dapat dibaca, sehingga tidak ada rekomendasi.',
      aviso: 'Ini hanya panduan: Anda dapat mengunduh model apa pun.',
      comprobando: 'Memeriksa komputer Anda…',
      niveles: {
        recomendado: 'Disarankan',
        lento: 'Mungkin lambat',
        'no-cabe': 'Tidak muat',
        desconocido: 'Tidak ada data',
      } as Record<string, string>,
      motivos: {
        'cabe-vram':
          'Muat dengan lega di memori kartu grafis (butuh ≈{necesario} dari {disponible}).',
        'justo-vram':
          'Muat di kartu grafis, tetapi pas-pasan (butuh ≈{necesario} dari {disponible}).',
        'solo-ram':
          'Tidak muat di kartu grafis dan akan berjalan di RAM (butuh ≈{necesario} dari {disponible} yang dapat dipakai): lebih lambat.',
        'cabe-ram':
          'Muat dengan lega di RAM (butuh ≈{necesario} dari {disponible} yang dapat dipakai).',
        'ram-justo':
          'Muat di RAM, tetapi pas-pasan (butuh ≈{necesario} dari {disponible} yang dapat dipakai): mungkin lambat.',
        'cpu-limite':
          'Muat di RAM dengan lega (butuh ≈{necesario} dari {disponible} yang dapat dipakai), tetapi tanpa kartu grafis yang berguna CPU menghitungnya lambat: mungkin lambat.',
        'sin-memoria': 'Butuh memori ≈{necesario}, sedangkan komputer Anda memiliki ≈{disponible}.',
        'sin-disco': 'Ruang kosong di disk tidak cukup untuk mengunduhnya (tersisa {disponible}).',
        'tamano-desconocido':
          'Ukuran model tidak dapat diperiksa (tidak ada koneksi ke registri Ollama).',
        'equipo-desconocido': 'Memori komputer Anda tidak dapat dibaca.',
      } as Record<string, string>,
    },
    descargar: {
      coincidencias: 'Model yang cocok',
      sinCoincidencias:
        'Tidak ada model yang dikenal yang cocok: Anda dapat mengetik nama persis dari ollama.com/library.',
      confirmarTexto:
        'Anda dapat membatalkan unduhan kapan saja; bagian yang sudah diunduh akan dibuang.',
      tamano: (t) => `Ukuran unduhan: ${t}.`,
      tamanoDesconocido:
        'Ukuran tidak dapat diperiksa (tidak ada koneksi ke registri Ollama). Model biasanya berukuran 1 hingga lebih dari 40 GB.',
      libre: (l) => `Ruang kosong di disk model: ${l}.`,
      libreDesconocido: 'Ruang disk yang kosong tidak dapat diukur.',
      sinEspacio: (t, l) =>
        `Ruang tidak cukup: model membutuhkan ${t} dan hanya ${l} yang kosong. Kosongkan sebagian ruang atau pilih model yang lebih kecil.`,
    },
  },
  proyectos: {
    github: {
      comprobando: 'Memeriksa koneksi ke GitHub…',
    },
    asistente: { ruby: 'Ruby', maven: 'Maven', gradle: 'Gradle' },
    tarjeta: {
      abrirBaseAdminer: (base: string) => `Buka «${base}» di Adminer`,
      opcionPgAdmin: 'Buka di pgAdmin',
      verEnBases: 'Lihat di Basis data',
      conectarRedis: 'Hubungkan ke Redis',
      redisYaConectado: (url: string) => `.env sudah memakai ${url}.`,
      redisDistintaTitulo: 'REDIS_URL sudah punya nilai lain',
      redisDistintaTexto: (url: string) =>
        `Nilainya akan diganti di barisnya sendiri dengan ${url}. Anda akan melihat pratinjau lebih dulu, dan salinan .env akan disimpan.`,
      redisDistintaConfirmar: 'Lihat perubahan',
    },
  },
  panel: {
    actividadDisco: {
      titulo: 'Disk',
      unidad: 'Drive',
      activo: 'Aktif',
      ayudaActivo: 'Waktu aktif: bagian waktu saat drive sedang membaca atau menulis.',
      lectura: 'Baca',
      escritura: 'Tulis',
      tipo: 'Jenis',
      tipoAyuda:
        'Jenis drive dan cara terhubungnya. Windows tidak melaporkan bentuknya (M.2 atau 2,5"); SSD NVMe hampir selalu M.2.',
      noDisponible: 'Aktivitas disk tidak tersedia di sistem ini.',
      graficaActivo: (unidad: string, valor: string) =>
        `Grafik waktu aktif disk ${unidad} selama 5 menit terakhir; sekarang ${valor}`,
      graficaTransferencia: (unidad: string, lectura: string, escritura: string) =>
        `Grafik baca dan tulis disk ${unidad} selama 5 menit terakhir; baca ${lectura}, tulis ${escritura}`,
    },
    insignias: { memoriaAlta: 'Memori tinggi' },
    discos: {
      salud: 'Kesehatan disk',
      titulo: 'Ruang disk',
      leyendo: 'Membaca disk…',
      sistema: 'Sistem',
      datos: 'Data WolfCore',
      ambos: 'Sistem dan data WolfCore',
      libre: (unidad, libre, pct) => `${unidad} ${libre} kosong (${pct} %)`,
      poco: 'Ruang kosong sedikit',
      casiLleno: 'Ruang hampir habis',
      liberar: 'Kosongkan ruang',
      versiones: 'Bersihkan versi yang tidak terpakai',
      temporales: 'Bersihkan berkas sementara dan cache WolfCore',
      ocupaMas: 'Lihat apa yang paling banyak memakan ruang',
    },
    alertas: {
      externo: (servicio: string, programa: string) =>
        `${servicio} sudah berjalan di luar WolfCore Dev (${programa}). Anda dapat memakainya apa adanya atau menutupnya agar dikelola WolfCore Dev.`,
      grupo: (n) => `Masalah ditemukan (${n})`,
      verTodos: (n) => `Tampilkan semua ${n}`,
      verMenos: 'Tampilkan lebih sedikit',
      masAcciones: 'Tindakan lainnya',
    },
    procesos: { resto: 'Layanan lainnya' },
  },
  captura: {
    copiarTexto: 'Salin teks dari tangkapan (gambar ke teks, di komputer ini)',
    textoCopiado: (n: number) => `Teks disalin (${n} karakter)`,
    textoSinMotor: 'Pembacaan gambar tidak tersedia.',
    textoSinIdioma:
      'Pasang satu bahasa di Alat › Gambar ke teks untuk dapat membaca teks pada tangkapan.',
    textoVacio: 'Tidak ada teks pada tangkapan.',
    errorTexto: 'Teks pada tangkapan tidak dapat dibaca.',
    grabacion: {
      errores: {
        permiso:
          'Sistem tidak mengizinkan perekaman. Berikan izin perekaman layar (atau mikrofon) lalu coba lagi.',
        sin_fuente:
          'Layar atau jendela yang dipilih sudah tidak ada. Segarkan daftar dan pilih yang lain.',
        codec: 'Komputer ini tidak dapat meng-encode video WebM.',
        escritura: 'Rekaman tidak dapat ditulis ke disk. Periksa ruang kosong.',
        otro: 'Perekaman berhenti karena kesalahan. Yang sudah terekam dipertahankan jika memungkinkan.',
      },
      calidades: {
        baja: 'Rendah',
        media: 'Sedang',
        alta: 'Tinggi',
      },
      ayuda:
        'Rekam layar penuh, satu jendela, atau satu area ke video WebM atau MP4. Semuanya terjadi di komputer ini: tidak ada yang diunggah ke layanan mana pun. Tidak ada yang direkam tanpa konfirmasi Anda.',
      noDisponible: 'Komputer ini saat ini tidak mengizinkan perekaman layar.',
      queGrabar: 'Apa yang direkam',
      pantalla: 'Layar penuh',
      ventana: 'Satu jendela',
      area: 'Satu area',
      actualizarLista: 'Segarkan daftar',
      sinPantallas: 'Tidak ada layar yang ditemukan.',
      sinVentanas: 'Tidak ada jendela terbuka untuk direkam.',
      elegirArea: 'Pilih area…',
      otraArea: 'Pilih area lain…',
      areaAyuda: 'Seret di layar untuk menandai persegi panjang yang akan direkam.',
      areaElegida: (ancho, alto) => `Area yang dipilih: ${ancho}×${alto} px`,
      opciones: 'Opsi',
      audioSistema: 'Audio sistem',
      audioSoloWindows: 'Audio sistem hanya dapat direkam di Windows.',
      microfono: 'Mikrofon',
      microfonoDispositivo: 'Perangkat mikrofon',
      microfonoPredeterminado: 'Default sistem',
      buscarMicrofonos: 'Cari mikrofon',
      microfonoAyuda:
        'Pencarian memakai mikrofon sesaat untuk membaca namanya; tidak ada yang direkam.',
      fps: 'Frame per detik',
      calidad: 'Kualitas',
      cuentaAtras: 'Hitung mundur 3 detik',
      excluirWolf: 'Sembunyikan WolfCore dari rekaman',
      excluirAyuda:
        'Jendela WolfCore (dan indikator mengambang) tidak akan muncul di video. Anda tetap melihatnya.',
      atajoDetener: 'Pintasan untuk berhenti',
      pulseAtajo: 'Tekan tombol…',
      cambiar: 'Ubah',
      atajoAyuda: 'Pintasan hanya terdaftar saat merekam; dilepas setelah selesai.',
      topeDuracion: 'Durasi maksimum',
      minutos: 'mnt',
      topeTamano: 'Ukuran maksimum',
      privacidad:
        'Semua yang muncul di layar yang dipilih akan direkam, termasuk kata sandi, pesan, dan notifikasi. Tutup yang tidak ingin ditampilkan sebelum mulai.',
      iniciar: 'Mulai merekam…',
      formatoNota:
        'Disimpan sebagai WebM (VP9 atau VP8 dengan audio Opus). Konversi ke MP4 memerlukan ffmpeg, yang belum ada di katalog WolfCore Dev; karena itu tidak ada yang dikonversi atau diunduh.',
      alternativaTitulo: 'Alternatif: perekam bawaan sistem Anda',
      confirmarTitulo: 'Mulai merekam?',
      confirmarTexto:
        'Periksa apa yang akan direkam. Perekaman hanya dimulai jika Anda menekan “Mulai merekam”.',
      si: 'Ya',
      no: 'Tidak',
      confirmarDetener: 'Cara menghentikan',
      confirmarDetenerValor: (atajo) => `Tombol Berhenti pada indikator atau ${atajo}`,
      confirmarLimite: 'Berhenti sendiri saat mencapai',
      confirmarLimiteValor: (minutos, mb) => `${minutos} mnt atau ${mb} MB`,
      empezar: 'Mulai merekam',
      cancelar: 'Batal',
      enCursoTitulo: 'Perekaman berlangsung',
      grabando: 'Merekam',
      enPausa: 'Dijeda',
      guardando: 'Menyimpan…',
      preparando: 'Menyiapkan…',
      pausar: 'Jeda',
      reanudar: 'Lanjutkan',
      detener: 'Berhenti',
      cercaDuracion: 'Hampir mencapai batas durasi: akan berhenti sendiri.',
      cercaTamano: 'Hampir mencapai batas ukuran: akan berhenti sendiri.',
      atajoEnCurso: (atajo) => `Pintasan untuk berhenti: ${atajo}`,
      atajoOcupado: 'Pintasan dipakai program lain; gunakan tombol Berhenti.',
      terminadaTitulo: 'Perekaman selesai',
      recuperadaTitulo: 'Rekaman dipulihkan dari sesi sebelumnya',
      guardadaEn: 'Disimpan di',
      sinGuardar: 'Belum disimpan: berada di folder sementara.',
      verVista: 'Buka pratinjau',
      guardar: 'Simpan sebagai…',
      descartar: 'Buang',
      nueva: 'Rekaman baru',
    },
    guiaArea: 'Seret untuk memilih area yang akan direkam. Esc membatalkan.',
    guiaTexto: 'Seret untuk memilih area yang teksnya ingin dibaca. Esc membatalkan.',
    errorArea: 'Area itu terlalu kecil. Pilih area lain.',
    realce: {
      titulo: 'Penekanan teks',
      ninguno: 'Tidak ada',
      contorno: 'Kontur',
      sombra: 'Bayangan',
    },
    barra: 'Alat gambar',
    herramientas: {
      recuadro: 'Kotak',
      flecha: 'Panah',
      linea: 'Garis',
      resaltador: 'Stabilo',
      texto: 'Teks',
      pixelar: 'Pikselasi',
      pixelarAyuda: 'Pikselasi (tidak aman untuk data sensitif: gunakan Sembunyikan)',
      ocultar: 'Sembunyikan',
      ocultarAyuda: 'Sembunyikan dengan isian solid (disarankan untuk data sensitif)',
    },
    deshacer: 'Urungkan',
    rehacer: 'Ulangi',
    copiar: 'Salin',
    copiarAyuda:
      'Salin ke papan klip. Papan klip Windows dapat menyimpannya dalam riwayatnya atau menyinkronkannya ke perangkat lain.',
    guardar: 'Simpan…',
    alConversor: 'Kirim ke pengonversi gambar',
    cerrar: 'Batal (Esc)',
    nuevaSeleccion: 'Pilihan baru',
    color: 'Warna',
    grosor: 'Ketebalan',
    formato: 'Format',
    cargando: 'Menyiapkan tangkapan…',
    guiaRegion: 'Seret untuk memilih area. Esc membatalkan.',
    guiaVentana: 'Pilih jendela yang ingin Anda tangkap. Esc membatalkan.',
    sinVentanas: 'Tidak ada jendela yang dapat ditangkap.',
    textoPlaceholder: 'Ketik lalu tekan Enter',
    copiada: 'Disalin ke papan klip',
    guardada: (archivo) => `Disimpan ke ${archivo}`,
    errorCargar: 'Tangkapan tidak dapat dibuka.',
    errorCopiar: 'Gambar tidak dapat disalin.',
    errorGuardar: 'Gambar tidak dapat disimpan.',
    errorConversor: 'Gambar tidak dapat dikirim ke pengonversi.',
    errorVentana: 'Jendela itu tidak dapat ditangkap.',
    dimensiones: (ancho, alto) => `${ancho}×${alto} px`,
    panel: {
      cuentaPantalla: (segundos: number): string =>
        `SELURUH layar akan diambil dalam ${segundos} dtk, termasuk semua yang terlihat saat itu (program lain juga).`,
      pestanas: 'Tangkapan atau perekaman',
      pestanaCaptura: 'Tangkapan',
      pestanaGrabacion: 'Perekaman',
      ayuda:
        'Semuanya terjadi di komputer ini: tangkapan tidak diunggah ke layanan mana pun dan tidak disimpan ke disk sampai Anda menyimpannya. Jendela WolfCore Dev disembunyikan sesaat agar tidak muncul di gambar.',
      region: 'Wilayah',
      regionAyuda: 'Seret di layar untuk memilih area.',
      ventana: 'Jendela',
      ventanaAyuda: 'Pilih salah satu jendela yang terbuka.',
      pantalla: 'Layar penuh',
      pantallaAyuda: 'Layar tempat kursor berada.',
      atajoActivo: (atajo) => `Pintasan global aktif: ${atajo} (wilayah).`,
      atajoInactivo: 'Tidak ada pintasan global. Nyalakan di Pengaturan.',
      noDisponible: 'Tangkapan layar tidak tersedia di komputer ini.',
      permisoDenegado:
        'Izin perekaman layar belum diberikan. Aktifkan untuk WolfCore Dev di pengaturan sistem.',
      ocupada: 'Sebuah tangkapan sedang berlangsung.',
    },
    ajustes: {
      titulo: 'Tangkapan layar',
      descripcion:
        'Wilayah, jendela, atau layar penuh dengan editor cepat. 100% lokal: tidak ada yang diunggah atau disimpan sampai Anda memutuskan.',
      activar: 'Pintasan global',
      activarAyuda:
        'Mati secara bawaan. Saat dinyalakan, pintasan hanya didaftarkan jika tidak dipakai program lain, dan dilepas saat WolfCore Dev ditutup.',
      atajo: 'Kombinasi',
      grabar: 'Ubah',
      grabando: 'Tekan kombinasinya…',
      grabandoAyuda:
        'Gunakan Ctrl atau Super dengan pengubah lain (misalnya Ctrl+Alt+Shift) dan huruf, angka, atau tombol F. Hindari pintasan umum seperti Ctrl+C.',
      formato: 'Format saat menyimpan',
      activado: (atajo) => `Pintasan ${atajo} dinyalakan.`,
      desactivado: 'Pintasan dimatikan.',
      ocupado: (atajo) =>
        `Pintasan ${atajo} sudah dipakai program lain dan tidak ada yang diubah. Coba kombinasi lain.`,
      ocupadoInicio:
        'Pintasan yang tersimpan sudah dipakai program lain dan tidak didaftarkan. Pilih kombinasi lain.',
      sinPermiso:
        'Di macOS izin perekaman layar diperlukan; Anda akan ditanya saat pertama kali menangkap.',
      formatoGuardado: 'Format disimpan.',
    },
  },
  ajustes: {
    telegram: {
      activoAyudaConectado:
        'Aktif: WolfCore Dev terhubung ke Telegram. Hanya menghubungi Telegram dan tidak membuka port.',
      activoAyudaSinConexion: 'Aktif, tetapi belum terhubung ke Telegram.',
      vinculoTitulo: 'Obrolan tertaut',
      vinculoAyuda:
        'Hanya satu obrolan pribadi yang dapat memakai bot. Dari akun Telegram Anda, kirim /start ke bot: akan muncul di sini untuk Anda setujui. Sebelum ada yang disetujui, bot tidak melakukan apa pun.',
      esperando: 'Menunggu seseorang mengirim /start ke bot…',
      pendientesTitulo: 'Obrolan yang mengirim /start',
      sinUsuario: 'tanpa @nama pengguna',
      aprobar: 'Setujui',
      descartar: 'Abaikan',
      aprobarTitulo: 'Tautkan obrolan ini?',
      aprobarTexto:
        '{nombre} ({usuario}, id {id}) dapat melihat status layanan, menyalakan dan mematikannya (dengan konfirmasi), serta bertanya kepada Zen-Pas. Setujui hanya jika itu Anda.',
      aprobarConfirmar: 'Ya, ini obrolan saya',
      vinculado: 'Tertaut dengan {nombre} ({usuario}, id {id}).',
      desvincular: 'Lepaskan',
      desvincularTitulo: 'Lepaskan obrolan ini?',
      desvincularTexto:
        'Bot tidak akan lagi membalas atau mengirim pemberitahuan ke obrolan ini. Anda dapat menautkan obrolan lain setelahnya.',
      desvincularConfirmar: 'Lepaskan',
      avisosTitulo: 'Pemberitahuan yang dikirim ke Telegram',
      avisosAyuda:
        'Sama seperti lonceng, hanya yang Anda centang. Maksimal satu per menit untuk jenis yang sama dan 20 per jam; teks tidak pernah memuat jalur atau kunci.',
      iaTitulo: 'Pertanyaan ke Zen-Pas',
      iaAyuda:
        'Teks bebas yang Anda tulis di obrolan dijawab Zen-Pas, dengan aturan dan penjaga rahasia yang sama.',
      iaModelo: 'Model untuk menjawab',
      iaLocal: 'Model lokal (Ollama)',
      iaNube:
        'Model ini berjalan di cloud: teks pertanyaan Anda akan keluar dari komputer. Bot akan memberi tahu pertama kali dan menunggu “Ya” dari Anda.',
      iaNubeAceptada: 'Anda sudah menerima pemberitahuan itu untuk model ini.',
      ignorados: 'Pesan dari obrolan lain yang diabaikan: {n}',
      registroTitulo: 'Log lokal',
      registroAyuda:
        'Yang diterima dan dikirim dari obrolan tertaut, tanpa token atau kunci. Hanya disimpan di komputer ini.',
      registroVacio: 'Belum ada aktivitas.',
      registroBorrar: 'Hapus log',
      sentidoRecibido: 'Diterima',
      sentidoEnviado: 'Dikirim',
      sentidoSistema: 'Sistem',
      errorGuardar: 'Perubahan Telegram tidak dapat disimpan',
      titulo: 'Telegram',
      descripcion:
        'Terima pemberitahuan WolfCore Dev di ponsel dan kendalikan layanan dari obrolan pribadi. Tidak membuka port: aplikasi hanya terhubung ke Telegram.',
      estadoConectado: 'Terhubung',
      estadoDesconectado: 'Terputus',
      estadoError: 'Galat',
      estadoSinConfigurar: 'Belum diatur',
      pasosTitulo: 'Cara membuat bot Anda (hanya sekali)',
      paso1: '1. Di Telegram, cari @BotFather (bertanda centang biru) lalu kirim /newbot.',
      paso2:
        '2. Pilih nama untuk bot, lalu nama pengguna yang berakhiran “bot”, misalnya my_wolfcore_bot.',
      paso3:
        '3. @BotFather akan membalas dengan token, baris seperti 123456789:AAH… Salin. Siapa pun yang memegang token itu mengendalikan bot: jangan dibagikan.',
      paso4:
        '4. Tempel di bawah lalu tekan “Simpan dan uji”. Disimpan terenkripsi di komputer ini dan tidak ditampilkan lagi.',
      tokenEtiqueta: 'Token bot',
      tokenPlaceholder: '123456789:AAH…',
      tokenFormato:
        'Tidak terlihat seperti token Telegram: angka, titik dua, dan huruf, tanpa spasi.',
      guardarProbar: 'Simpan dan uji',
      cambiar: 'Ubah',
      probar: 'Uji',
      quitar: 'Hapus token',
      cancelar: 'Batal',
      tokenGuardado: 'Token tersimpan (terenkripsi)',
      botEs: 'Bot Anda adalah @{usuario}.',
      abrirBot: 'Buka t.me/{usuario} di Telegram lalu kirim /start.',
      probarOk: 'Telegram merespons: bot @{usuario} berfungsi.',
      quitarTitulo: 'Hapus token Telegram?',
      quitarTexto:
        'Token terenkripsi dihapus, obrolan dilepas, dan bot berhenti bekerja. Untuk memakainya lagi, tempel token itu lagi.',
      quitarConfirmar: 'Hapus token',
      activo: 'Telegram diaktifkan',
      activoAyuda: 'Saat mati, WolfCore Dev tidak terhubung ke Telegram.',
    },
    herramientas: {
      pathAbrirVariables: 'Buka Variabel Lingkungan',
    },
    indiceAria: 'Bagian Pengaturan',
    avisos: {
      tipos: {
        'salud-disco': 'Peringatan kesehatan disk',
        'copia-seguridad': 'Peringatan cadangan',
        github: githubId.tipoAviso,
      },
    },
  },
  avisos: {
    verSaludDiscos: 'Lihat kesehatan disk',
    hacerRespaldo: 'Buat cadangan sekarang',
  },
  herramientas: {
    diff: {
      vacio: 'Ketik atau muat teks untuk dibandingkan.',
    },
    analizadorUrl: {
      copiarConClave: 'Salin (termasuk kata sandi)',
      copiarSinClave: 'Salin tanpa kata sandi',
      avisoSinTls:
        'Memakai skema tanpa enkripsi (http, ws, atau ftp): yang melewati jaringan dapat dibaca dan diubah.',
      avisoCredenciales:
        'URL berisi nama pengguna atau kata sandi. Jangan dibagikan atau dibiarkan di tempat yang terlihat: siapa pun yang melihatnya dapat memakainya.',
      avisoHomografo:
        'Nama mencampur alfabet atau memakai huruf yang menyerupai huruf Latin ({etiquetas}): mungkin homograf yang menirukan situs lain.',
      avisoRastreo: 'Tampaknya tautan pelacakan: {claves}.',
      avisoEsquema: 'Tidak ada skema: diasumsikan https://.',
      quitarRastreo: 'Hapus pelacakan',
      resultado: 'URL hasil',
      componente: 'Enkode atau dekode komponen',
      componenteAyuda:
        'Berguna untuk nilai parameter atau segmen path (pengodean persen: spasi = %20).',
      codificar: 'Enkode',
      decodificar: 'Dekode',
      decodificarMal: 'Bukan urutan % yang valid: tidak dapat didekode.',
      ayuda:
        'Tempel URL untuk melihat bagiannya, mengubah parameter, dan mengenali pelacakan atau tautan mencurigakan. Semua dilakukan di komputer ini: tidak ada permintaan jaringan yang dikirim.',
      entrada: 'URL yang dianalisis',
      limpiar: 'Bersihkan',
      invalida: 'Itu tampaknya bukan URL yang valid.',
      larga: 'URL terlalu panjang (maksimal {maximo} karakter).',
      esquema: 'Skema',
      usuario: 'Pengguna',
      clave: 'Kata sandi',
      host: 'Host',
      hostUnicode: 'Dalam Unicode',
      puerto: 'Port',
      puertoDefecto: '{puerto} (bawaan skema)',
      ninguno: '(tidak ada)',
      ruta: 'Path',
      segmentos: 'Segmen (didekode)',
      fragmento: 'Fragmen',
      parametros: 'Parameter kueri',
      colClave: 'Kunci',
      colValor: 'Nilai',
      anadir: 'Tambah parameter',
      quitar: 'Hapus parameter {clave}',
    },
    areaJuego: {
      abrirArchivo: 'Buka berkas…',
      guardarArchivo: 'Simpan sebagai…',
      guardado: 'Disimpan ke {archivo}.',
      salida: 'Keluaran standar',
      salidaError: 'Keluaran galat',
      sinSalida: '(kosong)',
      truncada: 'Dipotong hingga {tope}: keluaran lebih banyak daripada yang ditampilkan.',
      codigoSalida: 'Kode keluar',
      tiempo: 'Waktu',
      finPlazo: 'Dihentikan karena melewati batas waktu {segundos} dtk.',
      finDetenido: 'Dihentikan sebelum selesai.',
      senal: 'Berakhir oleh sinyal {senal}.',
      vacio: 'Tulis kode untuk dijalankan.',
      editorAria: 'Kode cuplikan',
      ayuda:
        'Tulis cuplikan, pilih bahasa, lalu tekan Jalankan. Berguna untuk berlatih dan menguji pengetahuan tanpa membuat proyek.',
      aviso:
        'Kode berjalan di komputer ANDA dengan izin Anda: dapat membaca, mengubah, atau menghapus berkas Anda dan menggunakan jaringan. Ini bukan lingkungan terisolasi (bukan sandbox). Jalankan hanya kode yang Anda pahami.',
      nota: 'Setiap eksekusi memakai folder sementara sendiri yang dihapus setelah selesai, lingkungan minimal (tanpa variabel atau kunci WolfCore Dev), dan hanya satu cuplikan berjalan pada satu waktu.',
      lenguaje: 'Bahasa',
      version: 'Versi',
      predeterminada: '{version} (bawaan)',
      sinRuntime: 'Belum ada versi {lenguaje} yang terpasang.',
      irVersiones: 'Buka Versi',
      ejecutar: 'Jalankan',
      ejecutando: 'Berjalan…',
      detener: 'Hentikan',
      atajo: 'Ctrl+Enter untuk menjalankan',
      plazo: 'Batas waktu (detik)',
      entrada: 'Masukan standar (opsional)',
      entradaAyuda: 'Teks yang diterima program lewat masukan standar.',
      ejemplo: 'Contoh',
      ejemploHola: 'Halo dunia',
      ejemploBucle: 'Perulangan',
      ejemploFuncion: 'Fungsi',
      modos: 'Mode area bermain',
      modoEditor: 'Editor',
      modoRetos: 'Tantangan',
      retos: {
        titulo: 'Tantangan belajar',
        intro:
          'Pertanyaan singkat untuk berlatih: pilih jawaban lalu baca penjelasannya. Tidak ada yang dijalankan dan Internet tidak dipakai.',
        lenguaje: 'Bahasa',
        nivel: 'Tingkat',
        niveles: {
          todos: 'Semua',
          facil: 'Mudah',
          medio: 'Sedang',
          dificil: 'Sulit',
        },
        tipos: {
          imprime: 'Apa yang dicetak?',
          completa: 'Isi bagian kosong (___)',
          error: 'Di baris mana kesalahannya?',
          orden: 'Pilih perintah yang benar',
        },
        puntos: 'Poin',
        racha: 'Beruntun',
        aciertos: 'Benar',
        record: 'Rekor',
        recordValor: (puntos, racha) => `${puntos} poin · beruntun ${racha}`,
        progreso: (n, total) => `Tantangan ${n} dari ${total}`,
        tabla: (nombre) => `Tabel ${nombre}`,
        debeImprimir: 'Harus mencetak:',
        linea: (numero) => `Baris ${numero}`,
        sinFilas: '(tidak ada baris)',
        correcto: (puntos) => `Benar! +${puntos} poin`,
        incorrecto: (respuesta) => `Bukan itu. Jawaban yang benar: ${respuesta}`,
        siguiente: 'Tantangan berikutnya',
        terminado: (n, total, puntos) =>
          `Babak selesai: ${n} dari ${total} benar dan ${puntos} poin.`,
        otraVez: 'Main lagi',
        nota: 'Rekor hanya disimpan di komputer ini. Penjelasan tersedia dalam bahasa Spanyol dan Inggris.',
      },
    },
    vozATexto: {
      ayuda:
        'Transkripsikan audio atau suara Anda sendiri dengan whisper.cpp. Semuanya terjadi di komputer ini: audio dan teks tidak pernah keluar.',
      avisoTiempo:
        'Tanpa kartu grafis yang kompatibel, transkripsi memakai prosesor dan bisa memakan waktu beberapa kali durasi audio, terutama dengan model kecil. Model minimum jauh lebih cepat, tetapi lebih sering salah.',
      fuente: 'Audio yang akan ditranskripsikan',
      zona: 'Jatuhkan atau pilih berkas audio',
      formatos:
        'Format yang didukung: {formatos}. M4A, AAC, dan video perlu dikonversi dulu: versi ini tidak menyertakan konverter audio.',
      elegir: 'Pilih audio…',
      cambiar: 'Ganti…',
      indicador: '● MEREKAM: mikrofon aktif',
      grabacionLista: 'Rekaman siap ({t}). Tekan “Transkripsikan”.',
      sinMicrofono:
        'Mikrofon tidak dapat digunakan. Periksa apakah Windows mengizinkan akses di Pengaturan › Privasi › Mikrofon dan ada mikrofon yang terhubung.',
      muyCorta: 'Rekaman terlalu pendek: tahan tombol selama Anda berbicara.',
      modelo: 'Model',
      idioma: 'Bahasa audio',
      automatico: 'Deteksi otomatis',
      sinMotor: 'Untuk mentranskripsi, pasang dulu programnya dan minimal satu model.',
      transcribir: 'Transkripsikan',
      transcribiendo: 'Mentranskripsikan…',
      resultado: 'Teks hasil transkripsi (dapat Anda koreksi)',
      vacio: 'Tidak ada suara bicara yang terdeteksi pada audio.',
      info: 'Memakan {segundos} dtk',
      detectado: 'Bahasa terdeteksi: {idioma}',
      copiar: 'Salin',
      copiado: 'Teks disalin.',
      guardarTxt: 'Simpan sebagai .txt…',
      guardarSrt: 'Simpan subjudul .srt…',
      guardado: 'Disimpan di {ruta}.',
      motorTitulo: 'Program whisper.cpp',
      motorBloqueado:
        'Program ini tidak memiliki checksum resmi yang dapat diverifikasi, jadi tidak dipasang.',
      modelosTitulo: 'Model: pasang minimal satu',
      modelosAyuda:
        'Model minimum paling cepat dan paling sering salah; model small lebih akurat tetapi lebih besar dan lebih lambat. Setiap model hanya diunduh jika Anda memintanya.',
      primeroPrograma: 'Pasang program whisper.cpp terlebih dahulu untuk memakai modelnya.',
      descripciones: {
        tiny: 'Minimum: tercepat, untuk catatan singkat dan komputer sederhana.',
        base: 'Dasar: keseimbangan kecepatan dan akurasi untuk sehari-hari.',
        small: 'Kecil: lebih akurat, untuk dikte panjang dan banyak bahasa.',
        'medium-q5_0': 'Menengah: sangat akurat dengan memori lebih sedikit (terkompresi).',
        'large-v3-turbo-q5_0':
          'Turbo terkompresi: hampir seakurat model besar; untuk komputer dengan RAM 16 GB atau lebih.',
        'large-v3-turbo': 'Turbo penuh: akurasi tertinggi; berat dan butuh lebih banyak memori.',
      },
      niveles: {
        rapido: 'Cepat',
        equilibrado: 'Seimbang',
        preciso: 'Akurat',
        muyPreciso: 'Sangat akurat',
      },
      recomendado: 'Disarankan untuk komputer ini',
      ram: 'RAM ≈ {ram}',
      modelos: {
        'medium-q5_0': 'Medium (q5_0)',
        'large-v3-turbo-q5_0': 'Large-v3 Turbo (q5_0)',
        'large-v3-turbo': 'Large-v3 Turbo',
        tiny: 'Minimum (tiny)',
        base: 'Dasar (base)',
        small: 'Kecil (small)',
      },
      empezarGrabar: 'Klik untuk merekam',
      detenerGrabar: 'Hentikan',
      tope: 'maksimal {m} menit; Esc juga menghentikan',
      privacidad:
        'Mikrofon hanya dipakai sejak Anda mengklik «Klik untuk merekam» sampai mengklik «Hentikan» (atau menekan Esc). Rekaman tetap di memori jendela: tidak disimpan dan tidak keluar dari komputer.',
    },
    textoAVoz: {
      ayuda:
        'Ubah teks menjadi suara dengan suara neural (Kokoro dan Piper, dijalankan oleh sherpa-onnx). Semuanya terjadi di komputer ini: teks tidak keluar dari sini.',
      voz: 'Suara',
      sinVoz: 'Pasang satu suara di bawah untuk memulai.',
      texto: 'Teks',
      placeholder: 'Ketik atau tempel teks yang ingin Anda dengar…',
      contador: '{n} dari {max} karakter',
      velocidad: 'Kecepatan: {v}×',
      escuchar: 'Dengarkan',
      generando: 'Membuat…',
      detener: 'Hentikan',
      guardarWav: 'Simpan sebagai .wav…',
      guardado: 'Disimpan di {ruta}.',
      duracion: 'Audio {segundos} dtk',
      noSuena: 'Audio tidak dapat diputar di jendela ini.',
      motorTitulo: 'Program suara (sherpa-onnx)',
      vocesTitulo: 'Suara: pasang minimal satu',
      vocesAyuda:
        'Kokoro terdengar lebih alami; suara Piper lebih ringan. Setiap suara hanya diunduh jika Anda memintanya.',
      calidad: 'Kualitas: {q}',
      probar: 'Coba suara',
      primeroPrograma: 'Pasang dulu program suara (sherpa-onnx) agar suara dapat dipakai.',
      calidades: {
        x_low: 'sangat rendah',
        low: 'rendah',
        medium: 'sedang',
        high: 'tinggi',
      },
    },
    imagenATexto: {
      capturar: 'Tangkap area layar',
      capturaPermiso: 'Izin untuk menangkap layar tidak ada.',
      capturaOcupada: 'Sudah ada tangkapan yang terbuka.',
      capturaNoDisponible: 'Tangkapan layar tidak dapat dibuka.',
      modo: 'Isi gambar',
      modos: {
        texto: 'Teks',
        codigo: 'Kode atau serial',
        tabla: 'Tabel atau kolom',
        linea: 'Satu baris',
      },
      modosAyuda: {
        texto: 'Paragraf, dokumen, dan tangkapan layar.',
        codigo:
          'Kunci produk, nomor seri, dan kode: tanpa kamus dan hanya dengan karakter yang diizinkan.',
        tabla: 'Menjaga kolom tetap sejajar dengan spasi.',
        linea: 'Satu baris teks, seperti judul atau kolom isian.',
      },
      listaBlanca: 'Karakter yang diizinkan',
      listaBlancaAyuda:
        'Rentang seperti A-Z atau 0-9 dan karakter tunggal; tanda hubung di akhir adalah tanda hubung.',
      patron: 'Yang diharapkan',
      patrones: {
        alfanumerico: 'Huruf dan angka',
        digitos: 'Hanya angka',
        letras: 'Hanya huruf',
      },
      corregir: 'Perbaiki kekeliruan umum (0/O, 1/I/l, 5/S, 8/B)',
      corregido: 'kekeliruan umum diperbaiki',
      preprocesar: 'Perbaiki gambar sebelum membaca',
      preprocesarAyuda:
        'Memperbesar teks kecil, meluruskan gambar, menghapus derau, dan mengubah teks terang di latar gelap.',
      verProcesada: 'Lihat gambar olahan',
      ocultarProcesada: 'Sembunyikan gambar olahan',
      preparando: 'Menyiapkan gambar…',
      procesado: {
        escala: 'diperbesar ×{n}',
        sinEscala: 'ukuran asli',
        invertida: 'warna dibalik',
        girada: 'diluruskan {grados}°',
        sinRuido: 'tanpa derau',
        noDisponible: 'Gambar ini tidak dapat diperbaiki (terlalu besar): akan dibaca apa adanya.',
      },
      codigos: 'Baca juga kode QR dan kode batang',
      copiarAuto: 'Salin teks ke papan klip setelah selesai',
      copiadoAuto: 'Teks dibaca dan disalin ke papan klip.',
      dudosas: 'Sorot kata yang meragukan ({n})',
      resaltar: 'Teks dengan kata meragukan disorot',
      confianzaPalabra: 'Keyakinan: {confianza}%',
      codigosTitulo: 'Kode yang dibaca',
      enlacesTitulo: 'Tautan dan kontak yang ditemukan',
      tipos: {
        url: 'Tautan',
        correo: 'Email',
        telefono: 'Telepon',
      },
      abrir: 'Buka',
      historial: 'Bacaan terakhir',
      historialAyuda:
        'Hanya di memori sesi ini: tidak disimpan ke disk dan dihapus saat aplikasi ditutup.',
      borrarHistorial: 'Hapus riwayat',
      restaurar: 'Lihat dan salin',
      atajo: 'Pintasan global “tangkap dan baca”',
      atajoAyuda:
        'Dengan {atajo} Anda memilih area layar dari program apa pun dan teksnya dibaca di sini. Hanya didaftarkan jika Anda mengaktifkannya.',
      atajoOcupado: 'Program lain sudah memakai {atajo}: tidak diaktifkan.',
      atajoActivado: 'Pintasan diaktifkan.',
      atajoDesactivado: 'Pintasan dinonaktifkan.',
      ayuda:
        'Baca teks pada gambar atau tangkapan layar dengan Tesseract. Semuanya terjadi di komputer ini: gambar tidak pernah keluar.',
      zona: 'Jatuhkan, pilih, atau tempel gambar (Ctrl+V)',
      elegir: 'Pilih gambar…',
      cambiar: 'Ganti…',
      pegar: 'Tempel dari papan klip',
      sinImagenPortapapeles: 'Tidak ada gambar di papan klip.',
      nombrePegada: 'Gambar yang ditempel',
      nombreCaptura: 'Tangkapan layar',
      idiomas: 'Bahasa teks (maksimal tiga)',
      sinIdiomas: 'Pasang setidaknya satu bahasa (di “Data bahasa”, di atas) untuk dapat membaca.',
      leer: 'Baca teks',
      leyendo: 'Membaca…',
      cancelar: 'Batal',
      consejo:
        'Teks yang tajam, lurus, dan kontras baik terbaca paling baik; foto miring atau buram lebih sering gagal.',
      resultado: 'Teks yang terbaca (dapat Anda koreksi)',
      vacio: 'Tidak ada teks yang ditemukan pada gambar.',
      info: 'Keyakinan rata-rata: {confianza}% · {segundos} dtk',
      copiar: 'Salin',
      copiado: 'Teks disalin.',
      guardar: 'Simpan sebagai .txt…',
      guardado: 'Disimpan di {ruta}.',
      datosTitulo: 'Data bahasa (pasang minimal satu)',
      datosAyuda:
        'Setiap bahasa adalah unduhan kecil opsional yang diperiksa dengan checksum yang dipublikasikan sumber resminya. Tidak ada yang diunduh kecuali Anda memintanya.',
    },
    motoresLocales: {
      instalar: 'Pasang',
      quitar: 'Hapus',
      instalado: 'Terpasang',
      instaladoVersion: 'Terpasang (versi {version})',
      bloqueado: 'Diblokir: tanpa checksum resmi',
      preparando: 'Menyiapkan…',
      descargando: 'Mengunduh dan memverifikasi… {pct}%',
      cancelar: 'Batalkan unduhan',
      confirmarTitulo: 'Unduh {nombre}',
      confirmarTexto:
        '{tam} akan diunduh dari sumber resmi dan diperiksa dengan checksum-nya sebelum dipasang. Ini opsional: tidak ada yang lain diunduh dan tidak ada yang Anda lakukan setelahnya keluar dari komputer Anda.',
      confirmarSi: 'Unduh',
      quitarTitulo: 'Hapus {nombre}',
      quitarTexto: 'Akan dihapus dari komputer ini. Anda dapat memasangnya lagi kapan saja.',
      quitarSi: 'Hapus',
      listo: '{nombre} terpasang.',
      quitado: '{nombre} dihapus.',
    },
    promptWsl: {
      titulo: 'Di WSL (Linux di dalam Windows)',
      intro: p12Id.wsl.intro,
      sinWsl: 'WSL belum siap di komputer ini: siapkan dulu dengan alat “WSL”.',
      sinDistros: 'WSL belum memiliki distribusi yang terpasang.',
      distro: 'Distribusi',
      programa: 'Program',
      usuario: 'Pengguna Linux',
      porDefecto: 'bawaan',
      necesarios: 'Program yang diperlukan',
      hay: 'Ada',
      falta: 'Tidak ada',
      faltan: (l: string) =>
        `Tidak ada di distribusi: ${l}. Instal di terminal WSL (meminta kata sandi Linux Anda) lalu kembali ke sini:`,
      instalado: (n: string) => `${n} sudah terpasang untuk pengguna ini.`,
      noInstalado: (n: string) => `${n} belum terpasang untuk pengguna ini.`,
      comandoOficial: 'Perintah resmi yang akan dijalankan di dalam distribusi:',
      aplicar: 'Terapkan di WSL',
      confirmarTitulo: (n: string, d: string) => `Instal ${n} di ${d}`,
      confirmarTexto:
        'Penginstal resmi di atas akan dijalankan di dalam distribusi tanpa hak administrator. Program diunduh dari GitHub dan, jika sudah ada berkas konfigurasi shell, penginstal sendiri menyimpan salinannya sebelum membuat yang baru. Bisa memakan beberapa menit.',
      confirmarSi: 'Ya, instal',
      instalando: 'Menginstal… (bisa memakan beberapa menit)',
      instaladoOk: 'Terpasang. Sekarang Anda dapat memilih tema.',
      yaEstaba: 'Sudah terpasang sebelumnya.',
      temas: 'Tema',
      sinTemas: 'Tema muncul setelah program terpasang.',
      temaAyuda: 'Beberapa tema (misalnya agnoster) membutuhkan Nerd Font di terminal.',
      elegirTema: 'Pilih tema',
      temaEnUso: (n: string) => `Tema yang dipakai: ${n}`,
      quitar: 'Hapus tema',
      abrirTerminal: 'Buka terminal baru di distribusi ini',
      sinUsuarios: 'Tidak ada pengguna ditemukan di /home distribusi ini.',
    },
    fuenteTerm: {
      titulo: 'Gunakan fon di terminal Anda',
      ayuda:
        'Terminal tidak mengganti fon sendiri. Di sini fon diatur di Windows Terminal dan VS Code dengan mengubah satu kunci pengaturan; yang lain tidak disentuh.',
      fuente: 'Fon yang dipakai',
      sinFuentes: 'Instal dulu sebuah Nerd Font dari daftar di atas.',
      sinArchivo:
        'Pengaturannya tidak ditemukan (program belum terpasang atau belum pernah dibuka).',
      noEditable:
        'Berkas itu tidak dapat diedit dengan aman (koma atau kurung rusak?). Tidak ada yang ditulis: periksa secara manual.',
      actual: (f: string) => `Fon saat ini: ${f}`,
      sinFuente: 'Fon belum ditetapkan',
      usar: (n: string) => `Gunakan di ${n}`,
      propias: (n: number) =>
        `Profil dengan fon sendiri: ${n}. Profil itu tidak akan mengikuti perubahan.`,
      yaUsa: 'Sudah memakai fon ini.',
      notaVsCode: 'Di VS Code, fon baru ditaruh paling depan dan yang lama tetap sebagai cadangan.',
    },
    temasOmp: {
      titulo: 'Tema',
      ayuda:
        'Pilih tema resmi Oh My Posh. Pratinjau ini hanya perkiraan: ikon sebenarnya digambar oleh fon Nerd Font Anda.',
      buscar: 'Cari tema',
      porOmision: 'Tema bawaan',
      enUso: (n: string) => `Tema yang dipakai di profil ini: ${n}`,
      elegido: (n: string) => `Tema yang dipilih: ${n}`,
      sinResultados: 'Tidak ada tema yang cocok.',
      faltan:
        'Tema resmi belum diunduh (sekitar 150 KB dari rilis resmi yang sama, dengan checksum terverifikasi).',
      descargar: 'Unduh tema',
      descargando: 'Mengunduh…',
      alterados: 'Tema yang diunduh berubah sejak diunduh, jadi tidak dipakai. Unduh ulang.',
      descargados: 'Tema telah diunduh.',
      siguiente:
        'Setelah memilih tema, tekan “Pratinjau profil” untuk melihat persis apa yang akan ditulis.',
      lista: 'Tema tersedia',
      aproximada: 'Tampilan perkiraan',
      sinPrograma: 'Instal Oh My Posh dulu untuk memilih tema.',
    },
    archivoAjeno: {
      vistaPrevia: 'Pratinjau perubahan',
      leyenda: 'Baris bertanda − dihapus dan baris bertanda + ditambahkan; sisanya tetap sama.',
      sinCambios: 'Sudah seperti ini: tidak ada yang perlu diubah.',
      escribir: 'Tulis perubahan',
      deshacer: 'Urungkan',
      deshacerAviso: (c: string) =>
        `SELURUH berkas dikembalikan ke salinan terakhirnya (${c}): perubahan setelahnya ikut dibatalkan, seperti terlihat di pratinjau.`,
      volverCopia: 'Kembali ke salinan',
      hecho: 'Selesai.',
      hechoCopia: (c: string) => `Selesai. Salinan cadangan: ${c}`,
      hechoDeshacer: 'Selesai: berkas kembali ke salinan terakhirnya.',
      nuevaTerminal:
        'Buka terminal baru untuk melihat perubahan: terminal yang sudah terbuka tidak mengambilnya.',
      abrirNueva: 'Buka terminal baru',
      archivo: 'Berkas',
      diffEtiqueta: 'Perbedaan berkas',
    },
    descomprimir: {
      estados: {
        enlace: 'tidak dibuat (tautan)',
        especial: 'tidak dibuat (khusus)',
        cifrada: 'berkata sandi',
        metodo: 'metode tidak didukung',
        ruta: 'jalur berbahaya',
        duplicada: 'nama berulang',
      },
      bloqueos: {
        ruta: 'Arsip berisi jalur berbahaya (absolut, dengan “..”, jalur jaringan, nama terpesan Windows, atau aliran “:”). Arsip telah dimanipulasi: tidak ada yang akan diekstrak.',
        duplicada:
          'Ada nama yang berulang (tanpa membedakan huruf besar/kecil): trik untuk menimpa file saat ekstrak. Tidak ada yang akan diekstrak.',
        cifrada: 'Berisi file yang dilindungi sandi, yang tidak dapat dibuka alat ini.',
        metodo: 'Menggunakan metode kompresi yang tidak didukung alat ini.',
        entradas: 'Jumlah entri melebihi batas yang diatur (Lanjutan).',
        bytes: 'Setelah diekstrak, ukurannya melebihi batas yang diatur (Lanjutan).',
        proporcion: 'Rasio hasil ekstrak/terkompresi mencurigakan: tampak seperti bom kompresi.',
      },
      ayuda:
        'Pilih berkas terkompresi (ZIP, 7z, RAR, tar.gz, tar.bz2, atau tar.xz) atau letakkan di sini. Sebelum mengekstrak, Anda melihat seluruh isinya beserta ukurannya. Tidak ada yang ditulis di luar folder tujuan dan tidak ada yang ditimpa tanpa konfirmasi Anda.',
      zona: 'Letakkan berkas terkompresi di sini',
      elegir: 'Pilih file…',
      cambiar: 'Ubah…',
      destino: 'Tujuan',
      destinoNueva: 'Folder baru di samping file: {nombre}',
      elegirCarpeta: 'Pilih folder lain…',
      usarNueva: 'Gunakan folder baru',
      contenido: 'Isi',
      resumen: '{archivos} file dan {carpetas} folder',
      omitidos: 'Tautan simbolis atau file khusus yang tidak akan dibuat: {n}.',
      colNombre: 'Nama',
      colTam: 'Ukuran',
      mas: 'Dan {n} lainnya tidak ditampilkan.',
      pisaTitulo: '{n} file akan ditimpa',
      pisaTexto:
        'Berkas ini sudah ada di folder tujuan dan berkas terkompresi memuat berkas lain dengan nama yang sama.',
      pisaConfirmar: 'Ya, timpa {n} file tersebut',
      avanzado: 'Lanjutan: batas keamanan',
      limitesAyuda:
        'Melindungi dari “bom” kompresi: file kecil yang memakan gigabyte setelah dibuka. Naikkan nilainya hanya jika Anda memercayai file tersebut.',
      limiteMb: 'Ukuran total maksimum (MB)',
      limiteEntradas: 'Maksimum entri',
      limiteProporcion: 'Rasio maksimum (hasil ekstrak / terkompresi)',
      extraer: 'Ekstrak',
      extrayendo: 'Mengekstrak…',
      cancelar: 'Batal',
      progreso: '{hechos} dari {total} file · {bytes}',
      listo: 'Diekstrak ke {ruta}: {archivos} file ({bytes}).',
      cancelado: 'Dibatalkan. Yang sudah diekstrak tetap di {ruta} ({archivos} file, {bytes}).',
      formatos:
        'ZIP, 7z, RAR, tar.gz (tgz), tar.bz2, dan tar.xz dapat dibuka. ZIP dibaca oleh aplikasi sendiri; sisanya dibaca program «tar» bawaan Windows (Windows 10 versi lama mungkin tidak bisa membaca 7z atau RAR: jika begitu, Anda diberi tahu).',
      contrasena:
        'Berkas yang dilindungi sandi tidak dapat dibuka di sini. Hapus sandinya dengan program yang membuatnya.',
    },
    registroPasos: {
      titulo: 'Yang dijalankan',
      ok: 'Berhasil',
      fallo: 'Gagal',
      noEjecutado: 'Tidak dijalankan',
      desconocido: 'Tidak diketahui',
    },
    promptTerminal: {
      intro:
        '“Prompt” adalah baris tempat Anda mengetik perintah. Dengan Oh My Posh, Oh My Zsh, atau Oh My Bash, prompt tampil dengan warna, ikon, dan info Git. Pilih sistem Anda dan ikuti langkahnya: perintahnya resmi dan Anda menempelkannya di terminal sendiri. Di Windows, Anda juga bisa melakukannya dari WolfCore Dev, dengan pratinjau dan konfirmasi.',
      sistema: 'Sistem Anda',
      detectar: 'Deteksi sistem saya',
      detectarAyuda:
        'Memilih otomatis sistem operasi komputer ini, yaitu yang sedang Anda gunakan sekarang.',
      detectado: (n) => `Sistem terdeteksi: ${n}`,
      esteEquipo: 'Komputer ini',
      notaWsl:
        'Jika Anda memakai WSL, pilih “Linux” lalu ikuti langkahnya di dalam distribusi Anda (misalnya Ubuntu).',
      shell: 'Shell Anda',
      shellAyuda:
        'Tidak tahu mana yang dipakai? Jalankan “echo $SHELL” di terminal: hasilnya berakhir dengan zsh atau bash.',
      hacerloAqui: 'Lakukan dari WolfCore Dev',
      hacerloMano: 'Langkah demi langkah dengan perintah',
      requisitosTitulo: '1. Periksa kebutuhan',
      reqWin:
        'Anda memerlukan winget, yang sudah ada di Windows 10 dan 11 yang diperbarui. Untuk memeriksanya, jalankan:',
      reqMac:
        'Anda memerlukan Zsh dan Git. Di macOS keduanya sudah ada (Git terpasang bersama alat baris perintah Xcode). Periksa dengan:',
      reqZshLinux:
        'Anda memerlukan Zsh, Git, curl, dan unzip. Pasang dengan baris untuk distribusi Anda (apt: Debian dan Ubuntu; dnf: Fedora):',
      reqBash:
        'Anda memerlukan Bash 4 atau lebih baru, Git, curl, dan unzip. Periksa versinya dan, jika ada yang kurang, pasang dengan baris untuk distribusi Anda (apt: Debian dan Ubuntu; dnf: Fedora):',
      instalarTitulo: '2. Pasang',
      instWin: 'Pasang Oh My Posh dengan winget, pemasang resmi Windows:',
      instZsh:
        'Jalankan pemasang resmi Oh My Zsh. Ia mengunduh dan menjalankan skrip proyek serta menyimpan salinan .zshrc Anda saat ini. Jika ingin memeriksanya dahulu, bacalah di halaman resmi.',
      instBash:
        'Jalankan pemasang resmi Oh My Bash. Ia mengunduh dan menjalankan skrip proyek serta menyimpan salinan .bashrc Anda saat ini. Jika ingin memeriksanya dahulu, bacalah di halaman resmi.',
      fuenteTitulo: '3. Pasang font Nerd Font',
      fuenteTexto:
        'Ikon pada prompt memerlukan font Nerd Font, misalnya Meslo. Tanpa itu Anda akan melihat kotak, bukan ikon. Setelah memasangnya, pilih di pengaturan terminal Anda.',
      fuenteWin: 'Di Windows, setelah Oh My Posh terpasang (tanpa administrator):',
      fuenteMac: 'Di macOS, dengan Homebrew:',
      fuenteLinux:
        'Di Linux, unduh Meslo dari proyek Nerd Fonts, pasang hanya untuk pengguna Anda, lalu segarkan cache font:',
      activarTitulo: '4. Aktifkan dan pilih tema',
      actWin:
        'Buka profil PowerShell Anda, tambahkan baris ini di akhir, simpan, lalu buka terminal baru:',
      actZsh:
        'Buka “~/.zshrc”, ubah baris ZSH_THEME ke tema yang Anda sukai (daftar tema ada di halaman resmi), lalu buka terminal baru:',
      actBash:
        'Buka “~/.bashrc”, ubah baris OSH_THEME ke tema yang Anda sukai (daftar tema ada di halaman resmi), lalu buka terminal baru:',
      volverTitulo: '5. Cara mengembalikan',
      volWin:
        'Hapus baris oh-my-posh dari profil Anda (atau gunakan “Hapus blok” di panel di atas) dan, jika mau, copot instalasinya:',
      volZsh:
        'Perintah ini menghapus Oh My Zsh dan memulihkan .zshrc Anda yang lama. Setelah itu, buka terminal baru:',
      volBash:
        'Perintah ini menghapus Oh My Bash dan memulihkan .bashrc Anda yang lama. Setelah itu, buka terminal baru:',
      volShell: 'Jika pemasang mengubah shell Anda ke Zsh dan Anda ingin kembali ke Bash:',
      oficial: 'Situs resmi',
      aviso:
        'Perintah di panduan dijalankan di terminal Anda, bukan di WolfCore Dev: bacalah sebelum menempel, karena beberapa mengunduh dan menjalankan skrip dari proyek resmi. Tombol WolfCore Dev (hanya Windows) selalu menulis dengan pratinjau dan konfirmasi Anda.',
      pasoFuente: '1. Font (Nerd Font)',
      pasoTema: '2. Tema Oh My Posh',
      pasoApariencia: '3. Tampilan Windows Terminal',
    },
    contrasenas: {
      pestanaGenerar: 'Buat',
    },
    fuentesNerd: {
      titulo: 'Pilih Nerd Font',
      ayuda:
        'Diunduh dari rilis resmi Nerd Fonts, sidik jari SHA-256-nya diverifikasi, dan dipasang hanya untuk pengguna Anda (tanpa administrator). Lalu pilih di pengaturan terminal atau editor Anda.',
      vistaPrevia: 'Pratinjau',
      sinVistaPrevia:
        'Pratinjau asli muncul setelah dipasang; sementara itu ditampilkan dengan font monospace sistem.',
      instalada: 'Terpasang',
      delSistema: 'Terpasang di sistem',
      noInstalada: 'Belum terpasang',
      instalar: 'Pasang',
      instalando: 'Mengunduh dan memasang…',
      quitar: 'Hapus',
      quitarTitulo: (nombre: string) => `Hapus ${nombre}?`,
      quitarTexto:
        'Hanya salinan pengguna Anda yang dihapus (nilai registri dan folder font Anda). Tidak ada yang disentuh di sistem. Jika terminal memakainya, perubahan terlihat setelah dimulai ulang.',
      instaladaOk: (nombre: string) => `${nombre} terpasang. Pilih di pengaturan terminal Anda.`,
      quitadaOk: (nombre: string) => `${nombre} dihapus.`,
      soloUsuario: 'Font yang terpasang di sistem tidak dapat dihapus dari sini.',
      buscar: 'Cari font…',
      filtro: 'Font yang ditampilkan',
      todas: (n) => `Semua (${n})`,
      soloInstaladas: 'Terpasang',
      sinResultados: 'Tidak ada font yang cocok dengan pencarian.',
      peso: 'Setiap font menampilkan ukuran unduhannya.',
      quitarVariantes:
        'Untuk font ini, varian Mono dan Propo yang terpasang untuk pengguna Anda juga dihapus.',
    },
    wsl: {
      comprobando: 'Memeriksa…',
      noSePudoComprobar: 'Gagal memeriksa',
      rebHora: 'Perkiraan waktu mulai ulang:',
      dlgComando: 'Perintah yang akan dijalankan:',
      comprobar: 'Periksa lagi',
      rebTitulo: 'Perlu mulai ulang',
      rebTexto:
        'Windows perlu dimulai ulang untuk menyelesaikan pengaktifan WSL. Simpan pekerjaan Anda dulu. WolfCore Dev tidak memulai ulang apa pun sendiri.',
      rebMasTarde: 'Mulai ulang nanti',
      rebAhora: 'Mulai ulang sekarang…',
      rebRecordatorio:
        'Baik: mulai ulang saat Anda bisa. WSL tidak akan berfungsi sampai saat itu.',
      rebDlgTitulo: 'Mulai ulang komputer',
      rebDlgTexto:
        'Komputer akan dimulai ulang dalam 60 detik dan Windows akan menutup aplikasi tanpa menyimpan perubahan. Simpan dan tutup pekerjaan Anda sekarang. Sementara itu Anda dapat membatalkannya dari sini.',
      rebDlgBoton: 'Mulai ulang dalam 60 detik',
      rebProgramado: 'Mulai ulang dijadwalkan dalam 60 detik.',
      rebCancelar: 'Batalkan mulai ulang',
      rebCancelado: 'Mulai ulang dibatalkan.',
      listoTitulo: 'WSL siap',
      listoTexto: 'WSL terpasang dan berfungsi. Anda dapat membuka terminal di dalam distribusi.',
      listoSinDistro:
        'WSL berfungsi, tetapi belum ada distribusi. Pilih satu di langkah 2 dan tekan “Pasang WSL…”.',
      listoPrimera:
        'Jika Anda baru memasang distribusi dan belum muncul di daftar, buka sekali dari menu Start (misalnya “Ubuntu”) untuk menyelesaikan pengaturannya dengan nama pengguna dan kata sandi.',
      paso2Intro:
        'Pilih apa yang akan dipasang. Hanya setelah Anda mengonfirmasi, WolfCore Dev menjalankan “wsl.exe --install” dengan hak administrator. Anda juga dapat mengaktifkan fiturnya sendiri dari Windows.',
      queInstalar: 'Apa yang dipasang',
      soloMotor: 'Hanya WSL, tanpa distribusi (saya pilih nanti)',
      abrirCaracteristicas: 'Buka Fitur Windows',
      instalar: 'Pasang WSL…',
      dlgTitulo: 'Pasang WSL',
      dlgInstalara: 'Yang akan dipasang:',
      dlgEfecto:
        'Fitur Windows yang dibutuhkan WSL akan diaktifkan dan pilihan Anda akan diunduh. Ini bisa memakan waktu beberapa menit dan memerlukan koneksi internet.',
      dlgUac:
        'Windows akan meminta hak administrator (UAC). Dengan itu hanya wsl.exe dari folder System32 Windows yang dijalankan, dengan argumen “--install”.',
      dlgReinicio:
        'Setelah selesai, kemungkinan perlu mulai ulang. WolfCore Dev tidak pernah memulai ulang komputer sendiri: Anda yang menentukan kapan.',
      dlgEntiendo:
        'Saya memahami bahwa hak administrator akan diminta dan mulai ulang mungkin diperlukan',
      dlgBoton: 'Pasang dengan hak administrator',
      resInstalado:
        'Instalasi selesai. Jika Windows memerlukannya, mulai ulang untuk menyelesaikan WSL.',
      resCancelado: 'Permintaan hak administrator dibatalkan: tidak ada yang dipasang.',
      resTiempo: 'Waktu tunggu habis. Tidak diketahui sejauh mana prosesnya; tekan “Periksa lagi”.',
      resFallo: 'Instalasi tidak selesai dengan baik. Periksa catatan di bawah.',
      etapaNoInstalado: 'WSL belum terpasang',
      etapaVirtualizacionApagada: 'Virtualisasi masih perlu diaktifkan',
      etapaReinicioPendiente: 'Komputer masih perlu dimulai ulang',
      etapaSinDistribucion: 'WSL terpasang, tetapi belum ada distribusi',
      etapaListo: 'WSL siap',
      paso1: '1. Periksa persyaratan',
      paso2: '2. Pasang WSL',
      paso3: '3. Mulai ulang komputer',
      paso4: '4. Gunakan WSL',
      reqArchivo: 'Program wsl.exe',
      reqMotor: 'Mesin WSL',
      reqMaquinaVirtual: 'Platform Mesin Virtual',
      reqSubsistema: 'Subsistem Windows untuk Linux',
      reqVirtualizacion: 'Virtualisasi di firmware (BIOS/UEFI)',
      reqReinicio: 'Mulai ulang tertunda di Windows',
      valEncontrado: 'Ditemukan',
      valNoEncontrado: 'Tidak ditemukan',
      valResponde: 'Merespons',
      valNoResponde: 'Tidak merespons',
      valActivada: 'Aktif',
      valDesactivada: 'Nonaktif',
      valSi: 'Ya',
      valNo: 'Tidak',
      valDesconocido: 'Tidak diketahui',
      reqNota:
        'Yang tampil sebagai “Tidak diketahui” tidak dapat dibaca tanpa hak administrator; itu tidak berarti ada masalah.',
      virtApagada:
        'Virtualisasi dinonaktifkan di firmware (BIOS/UEFI) dan WSL tidak dapat berjalan seperti itu. Ini tidak dapat diubah dari Windows: mulai ulang, masuk ke pengaturan firmware (biasanya dengan Del, F2, atau F10 saat menyala), lalu aktifkan “Intel Virtualization Technology” atau “SVM Mode” (AMD).',
      intro:
        'WSL memungkinkan Anda memakai Linux di dalam Windows. Panduan ini mendampingi Anda langkah demi langkah dan tidak mengubah apa pun di komputer tanpa konfirmasi Anda.',
      noDisponible: 'WSL tidak tersedia di komputer ini.',
      sinDistribuciones: 'WSL tidak memiliki distribusi yang terpasang.',
      distribucion: 'Distribusi',
      estado: 'Status',
      version: 'Versi',
      porDefecto: 'Bawaan',
      interna: 'Internal Docker Desktop: tidak dibuka',
      abrirTerminal: 'Buka terminal',
      puertos:
        'WSL sendiri menerbitkan port distribusi di 127.0.0.1; WolfCore Dev tidak membuka atau meneruskan port.',
      abierta: 'Terminal dibuka.',
      windowsTitulo: 'Opsi Windows',
      windowsTexto:
        'Selalu tersedia, apa pun status WSL: buka jendela Fitur Windows atau pasang WSL dengan PowerShell sebagai administrator (Windows akan meminta izin; Anda konfirmasi dulu di sini).',
      instalarPs: 'Pasang WSL dengan PowerShell (administrator)…',
      comandoPs:
        'Perintah setara, untuk Anda jalankan sendiri di PowerShell sebagai administrator:',
      caracteristicasNo:
        'Fitur Windows tidak bisa dibuka. Buka sendiri: klik Start, ketik «fitur Windows», lalu pilih «Aktifkan atau nonaktifkan fitur Windows».',
    },
    edicionWindows: {
      puntoDlgTitulo: 'Buat titik pemulihan',
      puntoDlgTexto:
        'Windows akan meminta hak administrator (UAC) untuk membuat titik pemulihan dengan Checkpoint-Computer. Tidak ada hal lain yang berubah; jika Perlindungan Sistem nonaktif, titik tidak dibuat.',
      puntoDlgBoton: 'Buat dengan hak administrator',
      dlgTitulo: 'Beralih dari Windows Home ke Pro',
      dlgPasos:
        'Dengan satu permintaan hak administrator (UAC), ini akan dijalankan dalam urutan berikut:',
      dlgClave:
        'Kuncinya adalah kunci generik publik Microsoft untuk peningkatan edisi; bukan lisensi dan tidak mengaktifkan Windows.',
      dlgReinicio:
        'Perubahan diakhiri dengan mulai ulang yang dilakukan Windows sendiri (changepk.exe), bukan WolfCore Dev, dan bisa terjadi begitu selesai. Simpan pekerjaan Anda SEBELUM mengonfirmasi.',
      dlgEntiendo:
        'Saya memahami bahwa Windows akan tetap belum diaktifkan sampai saya membeli lisensi',
      dlgBoton: 'Beralih ke Pro dengan hak administrator',
      resHecho:
        'Langkah-langkah telah dijalankan. Windows akan memulai ulang komputer atau meminta Anda memulai ulang untuk menyelesaikan: simpan pekerjaan Anda.',
      resCancelado: 'Permintaan hak administrator dibatalkan: tidak ada yang diubah.',
      resTiempo:
        'Waktu tunggu habis. Tidak diketahui sejauh mana perubahan berjalan; periksa edisinya.',
      resFallo: 'Perubahan tidak selesai dengan baik. Periksa catatan di bawah.',
      aviso:
        'Ini mengubah edisi menjadi Pro dengan kunci generik publik Microsoft untuk peningkatan edisi (bukan lisensi). Windows akan berada di Pro TANPA AKTIVASI sampai Anda membeli dan memasukkan lisensi Windows Pro asli.',
      antesTitulo: 'Sebelum mulai',
      antesTexto:
        'Simpan dan tutup pekerjaan Anda: Windows dimulai ulang selama perubahan. Kami menyarankan membuat titik pemulihan terlebih dahulu.',
      puntoBoton: 'Buat titik pemulihan',
      puntoAyuda:
        'Meminta hak administrator. Hanya berfungsi jika Perlindungan Sistem aktif di drive Windows.',
      puntoCreado: 'Titik pemulihan dibuat.',
      puntoApagada:
        'Tidak dapat dibuat: Perlindungan Sistem tampaknya nonaktif. Anda dapat mengaktifkannya di “Perlindungan Sistem”, atau melanjutkan tanpa titik pemulihan dengan risiko Anda sendiri.',
      puntoCancelado: 'Permintaan hak administrator dibatalkan: titik pemulihan tidak dibuat.',
      puntoTiempo:
        'Waktu tunggu habis: tidak diketahui apakah sudah dibuat. Periksa di “Perlindungan Sistem”.',
      puntoFallo: 'Titik pemulihan tidak dapat dibuat.',
      cambiar: 'Beralih ke Windows Pro…',
      releer: 'Periksa edisi lagi',
      intro:
        'Menampilkan edisi Windows komputer ini dan, jika Home, memandu Anda beralih ke Pro. Membaca edisi tidak memerlukan hak administrator.',
      edicion: 'Edisi',
      home: 'Windows Home',
      pro: 'Pro atau lebih tinggi',
      otra: 'Edisi lain',
      noLeida: 'Edisi Windows tidak dapat dibaca.',
      guiaHome:
        'Komputer ini memakai Windows Home. Anda dapat beralih ke Pro dari sini, tetapi baca dulu artinya.',
      pasos:
        'Setelah selesai dan komputer dimulai ulang, Windows akan berada di Pro tanpa aktivasi. Untuk mengaktifkannya, beli dan masukkan lisensi Windows Pro asli di Pengaturan › Aktivasi.',
      abrir: 'Beli atau masukkan lisensi (Aktivasi)',
      noAbrio: 'Tidak dapat dibuka. Buka Pengaturan › Sistem › Aktivasi.',
      yaPro: 'Komputer ini sudah memiliki edisi Pro atau lebih tinggi.',
      sinClaves:
        'WolfCore Dev tidak menyertakan aktivator atau alat pihak ketiga dan tidak pernah meminta atau menyimpan kunci produk. Hanya memakai kunci generik publik Microsoft untuk mengganti edisi, yang bukan lisensi.',
      version: 'Versi',
      compilacion: (c: string) => `build ${c}`,
      soloIdiomaTitulo: 'Windows Home Single Language: peralihan ke Pro sering gagal',
      soloIdiomaTexto:
        'Edisi ini (Home Single Language) terpasang bawaan pada banyak laptop. Dengan kunci generik Windows Pro, Windows biasanya menolak perubahan dengan pesan kesalahan, karena edisi ini tidak mendukung peningkatan dengan kunci generik. Pilihan, tidak ada yang wajib:',
      soloIdiomaOpciones: [
        'Coba saja: tidak ada yang rusak jika gagal, dan pada beberapa versi cara ini berhasil.',
        'Beli lisensi Windows Pro dan masukkan di Pengaturan › Aktivasi: Windows melakukan peningkatan dengan lisensi tersebut.',
        'Tetap di Home jika Anda tidak membutuhkan fitur Pro: WSL 2 dan Docker Desktop berjalan di Home.',
      ],
      proteccionTitulo: 'Perlindungan Sistem',
      proteccionQue:
        'Perlindungan Sistem adalah fitur Windows yang menyimpan salinan kondisi sistem (titik pemulihan). Jika perubahan edisi bermasalah, salinan itu memungkinkan Anda kembali ke kondisi sebelumnya.',
      proteccionPorque:
        'Aktifkan sebelum mengubah edisi: tanpa itu titik pemulihan tidak dapat dibuat, dan jika terjadi kegagalan, tidak ada salinan untuk kembali.',
      proteccionEstado: 'Status',
      proteccionActiva: 'Aktif',
      proteccionApagada: 'Nonaktif',
      proteccionDesconocida: 'Tidak dapat diperiksa',
      proteccionReleer: 'Periksa lagi',
      proteccionDirectiva:
        'Kebijakan di komputer ini (dari organisasi atau administrator Anda) menonaktifkannya: fitur ini tidak dapat diaktifkan dari jendela Windows.',
      proteccionPasosTitulo: 'Cara mengaktifkannya',
      proteccionPasos: [
        'Tekan Win + R, ketik SystemPropertiesProtection, lalu tekan Enter (atau gunakan tombol di bawah).',
        'Di bawah “Pengaturan Perlindungan”, pilih drive C: (Sistem).',
        'Klik “Konfigurasikan…”.',
        'Pilih “Aktifkan perlindungan sistem”.',
        'Di bawah “Penggunaan Maksimum”, biarkan antara 5% dan 10% dari disk.',
        'Klik “OK” lalu tutup jendela. Setelah itu klik “Periksa lagi”.',
      ],
      proteccionAbrir: 'Buka Perlindungan Sistem',
      proteccionNoAbrio:
        'Tidak dapat dibuka. Tekan Win + R, ketik SystemPropertiesProtection, lalu tekan Enter.',
      puntoTitulo: 'Titik pemulihan',
      puntoNecesitaProteccion:
        'Aktifkan Perlindungan Sistem terlebih dahulu (di atas): jika nonaktif, titik pemulihan tidak dapat dibuat dan tidak ada izin yang diminta.',
      puntoReciente:
        'Titik pemulihan terbaru sudah ada; Windows hanya membuat satu setiap 24 jam. Titik itu memungkinkan Anda kembali, jadi Anda dapat melanjutkan.',
    },
    ohMyPosh: {
      politicaRebaja:
        'Perhatian: kebijakan Anda saat ini lebih ketat daripada bawaan (AllSigned atau ditetapkan secara eksplisit). Mengubahnya ke RemoteSigned MENURUNKAN keamanan pengguna Anda: skrip lokal tidak lagi memerlukan tanda tangan.',
      politica: 'Kebijakan eksekusi PowerShell',
      politicaBloquea: (politica: string) =>
        `PowerShell tidak mengizinkan profil Anda berjalan (kebijakan saat ini: ${politica}), sehingga Oh My Posh tidak muncul.`,
      politicaDirectiva:
        'Kebijakan organisasi Anda menetapkan hal ini: WolfCore Dev tidak dapat mengubahnya.',
      politicaCorregir: 'Izinkan profil saya (RemoteSigned, hanya pengguna saya)',
      politicaExplica:
        'Kebijakan akan diubah menjadi RemoteSigned hanya untuk pengguna Anda (tanpa administrator): skrip Anda sendiri, seperti profil, dapat berjalan, dan skrip yang diunduh dari internet tetap memerlukan tanda tangan. Tidak ada yang diubah pada komputer atau pengguna lain.',
      politicaSi: 'Ya, ubah untuk pengguna saya',
      politicaHecha:
        'Selesai: PowerShell kini dapat menjalankan profil Anda. Buka terminal baru untuk memeriksanya.',
      politicaSigue:
        'Kebijakan masih memblokir profil: mungkin aturan lain di komputer yang menetapkannya. Coba di terminal baru.',
      fuenteInstalar: 'Instal font Meslo',
      fuenteInstalando: 'Menginstal font…',
      fuenteInstalada:
        'Font terinstal. Pilih «MesloLGM Nerd Font» di pengaturan terminal Anda dan buka terminal baru.',
      fuenteAviso:
        'Tombol ini mengunduh font Meslo (Nerd Font) dari GitHub, dari proyek resmi Nerd Fonts, dengan Oh My Posh sendiri dan menginstalnya hanya untuk pengguna Anda, tanpa administrator. Memerlukan internet.',
      fuenteSitio: 'Buka nerdfonts.com',
      abrirTerminal: 'Buka terminal',
      intro:
        'Oh My Posh menampilkan prompt berwarna dengan info Git di PowerShell. WolfCore Dev mengunduhnya dari rilis resmi (dengan checksum terverifikasi) dan hanya menulis satu blok bertanda di profil Anda, lengkap dengan pratinjau dan cadangan.',
      programa: 'Program',
      instalado: (version: string) => `Terpasang (versi ${version})`,
      noInstalado: 'Belum terpasang',
      alterado: 'Berkas berubah sejak dipasang, sehingga tidak akan digunakan. Pasang ulang.',
      instalar: 'Pasang Oh My Posh',
      instalando: 'Memasang…',
      perfil: 'Profil PowerShell',
      perfilNoInstalado: 'belum terpasang',
      vistaPrevia: 'Pratinjau profil',
      sinCambios: 'Tidak ada perubahan: profil sudah seperti ini.',
      poner: 'Tulis ke profil',
      quitar: 'Hapus blok',
      aplicado: 'Profil diperbarui. Buka terminal baru untuk melihatnya.',
      copia: (ruta: string) => `Cadangan profil sebelumnya: ${ruta}`,
      fuente: 'Font Nerd Font',
      fuenteDetectada: 'Sebuah Nerd Font terpasang di komputer ini.',
      fuenteNo: 'Nerd Font tidak terdeteksi: tanpanya, ikon Oh My Posh tampil sebagai kotak.',
      fuenteGuia:
        'Jika Anda ingin melakukannya manual, jalankan perintah ini di PowerShell (tanpa administrator) atau unduh font dari nerdfonts.com. Lalu pilih di pengaturan terminal Anda.',
      nota: 'WolfCore Dev tidak pernah menjalankan profil Anda: hanya menulis blok di antara tanda WolfCore Dev, sisanya tetap sama.',
      hayBloque: 'Profil ini sudah memiliki blok WolfCore Dev.',
    },
    conversor: {
      motorAyudaResumen: 'Yang dikonversi WolfCore Dev sendiri dan tambahan dari LibreOffice',
      necesitaMotor: 'Perlu LibreOffice',
      aproximada: 'Tata letak bisa berubah',
      variasPaginas: 'PDF multi-halaman disimpan sebagai .zip dengan satu gambar per halaman.',
      avisoMotor:
        'Konversi ini memerlukan LibreOffice. Unduh di bawah (mesin opsional) atau pilih konversi lain.',
      cancelar: 'Batalkan konversi',
      pdfTitulo: 'Alat PDF',
      pdfAyuda:
        'Semua dilakukan di komputer ini dan selalu dibuat berkas baru: berkas asli tidak disentuh.',
      unir: 'Gabung PDF',
      unirAyuda: 'Menggabungkan beberapa PDF menjadi satu, sesuai urutan daftar.',
      dividir: 'Pisah PDF',
      dividirAyuda: 'Memisah PDF per halaman atau rentang; beberapa bagian dimasukkan ke .zip.',
      comprimir: 'Kompres PDF',
      comprimirAyuda: 'Menyimpan ulang lebih ringan; jika tidak mengecil, tidak membuat apa pun.',
      rotar: 'Putar PDF',
      rotarAyuda: 'Memutar semua halaman atau hanya yang Anda sebutkan.',
      agregarPdf: 'Tambah PDF',
      subir: 'Naik',
      bajar: 'Turun',
      paginas: 'Halaman (opsional)',
      paginasAyuda: 'Misalnya 1-3, 5. Kosong: semua halaman (pada Pisah, satu bagian per halaman).',
      grados: 'Rotasi',
      unirBoton: 'Gabung dan simpan…',
      dividirBoton: 'Pisah dan simpan…',
      rotarBoton: 'Putar dan simpan…',
      motorTitulo: 'Mesin LibreOffice (opsional)',
      motorSistema: 'Menggunakan LibreOffice yang terpasang di komputer ini.',
      motorPropio: (v: string) => `Menggunakan LibreOffice yang diunduh WolfCore Dev (${v}).`,
      motorNinguno:
        'Tidak ada mesin LibreOffice: hanya konversi yang dilakukan WolfCore Dev sendiri yang tersedia.',
      motorAyuda:
        'Tanpa mesin, WolfCore Dev mengonversi sendiri: Word ke HTML, Markdown, dan teks; Excel dan CSV saling; Markdown dan HTML ke PDF; PDF ke teks, JPG, dan PNG; serta gambar saling. Dengan LibreOffice ditambah: Word ke PDF dan ODT, Excel ke PDF, ODS, dan HTML, PowerPoint ke PDF, ODS ke Excel, PDF, dan CSV, serta PDF ke Word (tata letak bisa berubah).',
      motorOficial:
        'MSI resmi dari The Document Foundation diunduh, sidik jari SHA-256-nya diverifikasi, lalu diekstrak tanpa dipasang (tanpa administrator).',
      motorDescargar: (mb: number) => `Unduh LibreOffice (${mb} MB)`,
      motorDescargando: 'Mengunduh dan menyiapkan… bisa memakan beberapa menit.',
      motorQuitar: 'Hapus mesin yang diunduh',
      motorListo: 'LibreOffice siap mengonversi.',
      motorQuitado: 'Mesin dihapus.',
      cuadriculaGrados90: '90° ke kanan',
      cuadriculaGrados180: '180°',
      cuadriculaGrados270: '90° ke kiri',
      avisoLibreOfficeResumen: 'Konversi ini memakai LibreOffice yang sudah terpasang',
    },
    bom: {
      explicacionResumen:
        'Menampilkan berkas yang memiliki BOM dan menyimpan salinan sebelum dibersihkan',
    },
    certificados: {
      nombreInvalido: (nombre: string): string =>
        `“${nombre}” bukan nama atau IP yang valid: gunakan huruf tanpa aksen, angka, dan tanda hubung (tanpa spasi atau simbol).`,
      comodinInvalido: (nombre: string): string =>
        `“${nombre}” bukan wildcard yang valid: gunakan *. di awal dan domain dengan dua bagian atau lebih (misalnya *.situsku.test).`,
      ipInvalida: (nombre: string): string =>
        `“${nombre}” bukan IP yang valid: setiap angka berkisar dari 0 sampai 255.`,
      demasiadoLargo: (nombre: string): string =>
        `“${nombre}” terlalu panjang: maksimal 253 karakter secara keseluruhan dan 63 per bagian di antara titik.`,
      sinCa:
        'Otoritas sertifikat (CA) WolfCore Dev belum ada: pasang dulu agar bisa menerbitkan sertifikat.',
      instalarCa: 'Pasang CA',
      explicacionResumen: 'Menandatangani sertifikat dengan CA lokal WolfCore Dev',
    },
    entorno: {
      editorPath: {
        riesgoCarpeta:
          'Folder ini dapat diubah oleh program tanpa izin administrator; menambahkannya ke PATH sistem berisiko.',
        abrirRespaldo: 'Buka cadangan sebagai usulan',
        respaldoAjeno:
          'Cadangan itu berasal dari sesi sebelumnya sehingga tidak diterapkan dengan satu klik. Buka sebagai usulan dan simpan dengan cara biasa (pratinjau, «Ya», dan izin administrator).',
        rutaRealDe: 'Jalur sebenarnya: {ruta}',
        deshacerVista: 'Ini yang akan disimpan jika Anda mengonfirmasi:',
        razones: {
          vacia: 'kosong',
          punto_y_coma: 'berisi “;”',
          comillas: 'berisi tanda kutip',
          control: 'berisi karakter kontrol',
          caracteres: 'berisi karakter tidak valid (< > | ? *)',
          porcentaje: '“%” tanpa pasangan',
          larga: 'terlalu panjang',
        },
        ayuda:
          'Setiap baris adalah folder di PATH. “Nilai” adalah yang tersimpan (dengan %VARIABEL%) dan “Jalur nyata” adalah hasil setelah diperluas. Perubahan tidak disimpan sampai Anda menekan “Simpan”.',
        ambitoUsuario: 'Pengguna',
        ambitoSistema: 'Sistem',
        sistemaAviso:
          'PATH sistem memengaruhi semua pengguna komputer ini. Di sini hanya bisa dilihat: untuk mengubahnya tekan “Edit”, lalu saat menyimpan konfirmasi dengan “Ya” dan terima izin administrator Windows.',
        editarSistema: 'Edit',
        colValor: 'Nilai',
        colReal: 'Jalur nyata',
        colEstado: 'Status',
        noExiste: 'Tidak ada',
        repetida: 'Duplikat',
        sinVariable: 'Variabel tidak terdefinisi',
        red: 'Jalur jaringan (tidak diperiksa)',
        subir: 'Naik',
        bajar: 'Turun',
        editar: 'Edit',
        borrar: 'Hapus',
        aceptar: 'OK',
        anadirCarpeta: 'Tambah folder…',
        anadirEscrita: 'Atau ketik jalur atau %VARIABEL%\\folder',
        anadir: 'Tambah',
        quitarInexistentes: 'Hapus yang tidak ada ({n})',
        quitarRepetidas: 'Hapus duplikat ({n})',
        recargar: 'Muat ulang',
        abrirVariables: 'Buka Variabel Lingkungan',
        resultado: 'Hasil',
        longitud: '{n} dari {max} karakter',
        longitudAviso: 'Lebih dari {n} karakter: beberapa program lama memotongnya.',
        excede: 'Melebihi maksimum {n} karakter: tidak dapat disimpan. Hapus beberapa entri.',
        cambios: 'Perubahan',
        agregada: 'Ditambahkan',
        quitada: 'Dihapus',
        movida: 'Dipindahkan',
        sinCambios: 'Tidak ada perubahan yang belum disimpan.',
        invalida: 'Entri tidak valid: {razon}',
        guardar: 'Simpan',
        cancelar: 'Batal',
        deshacer: 'Urungkan penyimpanan terakhir',
        respaldoFecha: 'Cadangan terakhir: {fecha}',
        guardado: 'Tersimpan. Cadangan bertanggal dari nilai sebelumnya telah dibuat.',
        terminales: 'Terminal yang sudah terbuka tidak melihat perubahan: buka terminal baru.',
        sistemaTitulo: 'Ubah PATH SISTEM?',
        sistemaTexto:
          'Memengaruhi semua pengguna komputer ini. Windows akan meminta izin administrator. Salinan bertanggal dari nilai saat ini disimpan lebih dulu dan Anda dapat mengurungkannya dari sini.',
        sistemaSi: 'Ya, ubah PATH sistem',
        deshacerTitulo: 'Urungkan penyimpanan terakhir?',
        deshacerTexto:
          'Nilai dari cadangan {fecha} akan dipulihkan. Nilai saat ini juga dicadangkan, sehingga Anda bisa mengurungkannya lagi.',
        deshacerSi: 'Ya, urungkan',
        vacio: 'PATH kosong.',
      },
      discos: {
        repuestoValor: '{n} % (alarm pabrikan: {u} %)',
        ficha: {
          estimadoWolf: 'Perkiraan WolfCore',
          estados: {
            ok: 'Normal',
            atencion: 'Perhatian',
            critico: 'Kritis',
            sinDato: 'Tanpa data',
          },
          recomendacion: {
            excelente: 'Tidak perlu melakukan apa pun. Teruskan pencadangan rutin Anda.',
            buena: 'Terus cadangkan data penting dan periksa layar ini sesekali.',
            regular: 'Segera buat cadangan dan periksa disk ini lebih sering.',
            mala: 'Segera cadangkan semua yang penting dan rencanakan penggantiannya.',
            noDisponible:
              'Tanpa data tidak ada yang bisa disarankan secara khusus; tetap buat cadangan seperti biasa.',
          },
          explicacion: {
            excelente:
              'Disk dalam kondisi sangat baik: Windows tidak melihat masalah dan tidak ada tanda keausan.',
            buena:
              'Disk berfungsi dengan baik. Ada keausan normal akibat pemakaian, tetapi tidak mengkhawatirkan.',
            regular:
              'Disk memiliki peringatan (keausan, suhu, atau kesalahan). Masih berfungsi, tetapi perlu dipantau.',
            mala: 'Disk menunjukkan tanda-tanda kerusakan yang serius. Bisa berhenti berfungsi kapan saja.',
            noDisponible:
              'Windows tidak memberikan data yang cukup untuk menilai disk ini. Anda dapat mencoba pembacaan dengan izin administrator.',
          },
          niveles: {
            excelente: 'Sangat baik',
            buena: 'Baik',
            regular: 'Cukup',
            mala: 'Buruk',
            noDisponible: 'Tidak tersedia',
          },
          salud: 'Kesehatan',
          rendimiento: 'Kinerja',
          estimado: 'Perkiraan',
          tiempoEncendido: 'Waktu menyala (hari)',
          escrito: 'Total data yang ditulis',
          escritoMotivo:
            'Windows tidak memberikan nilai ini tanpa pembaca S.M.A.R.T. lengkap. Alat ini tidak memasang apa pun dan tidak meminta izin tambahan untuk mendapatkannya.',
          vidaRestante: 'Perkiraan sisa umur (tahun)',
          vidaAgotada: 'Habis',
          vidaSinBase: 'Belum dapat diperkirakan: keausan terukur 0 % atau data tidak lengkap.',
          vidaHdd: 'Tidak berlaku: hard disk tidak melaporkan keausan.',
          vidaUsada: 'Umur terpakai',
          estimacion:
            'Kesehatan dan kinerja adalah perkiraan kasar yang dihitung dari data yang diberikan Windows (status, suhu, kesalahan, dan keausan). Ini bukan angka pabrikan maupun uji kecepatan.',
          rendimientoSin:
            'Tanpa pembacaan suhu atau kesalahan, tidak ada dasar untuk memperkirakan.',
          atributos: 'Atribut yang diberikan Windows (mirip S.M.A.R.T.)',
          colAtributo: 'Atribut',
          colValor: 'Nilai',
          colEstado: 'Status',
        },
        titulo: 'Kesehatan disk',
        intro:
          'Kondisi setiap disk menurut Windows, tanpa memasang apa pun. Hanya baca: tidak ada yang diubah pada disk.',
        actualizar: 'Muat ulang',
        leerAdmin: 'Baca dengan izin administrator',
        leerAdminAyuda:
          'Windows akan meminta izin Anda (UAC) hanya saat Anda menekan tombol ini. Tombol ini hanya membaca data dan tidak pernah berjalan sendiri.',
        sinDiscos: 'Windows tidak melaporkan disk fisik apa pun.',
        numeroDisco: 'Disk {n}',
        unidades: 'Drive: {u}',
        sinUnidades: 'Tanpa huruf drive',
        formato: {
          particion: 'Tabel partisi',
          sistemaArchivos: 'Sistem berkas',
          ayuda: {
            gpt: 'GPT adalah format modern: mendukung disk lebih dari 2 TB dan banyak partisi, dan dipakai komputer dengan boot UEFI.',
            mbr: 'MBR adalah format lama: hanya memakai hingga 2 TB dan 4 partisi primer; dipakai komputer dengan boot BIOS klasik.',
            raw: 'RAW: disk belum diinisialisasi (belum punya tabel partisi).',
          },
        },
        datosWolf: 'Data WolfCore Dev',
        proyectos: 'Proyek',
        tipoDesconocido: 'Jenis tidak dilaporkan',
        veredictos: {
          bien: 'Baik',
          atencion: 'Perlu perhatian',
          critico: 'Kritis',
          no_disponible: 'Tidak tersedia',
        },
        motivos: {
          repuesto_bajo:
            'Cadangan tersedia NVMe turun menjadi {repuesto} % (alarm pabrikan di {umbralRepuesto} %).',
          errores_medio: 'Drive NVMe mencatat {medio} kesalahan media dan integritas data.',
          aviso_nvme:
            'Drive NVMe mengaktifkan peringatan kritisnya sendiri (cadangan rendah, suhu, keandalan menurun, atau hanya-baca).',
          estado_warning: 'Windows melaporkan status “Warning” (peringatan).',
          estado_unhealthy: 'Windows melaporkan status “Unhealthy” (bermasalah).',
          estado_operacional: 'Status operasional menunjukkan adanya kegagalan ({estado}).',
          errores_sin_corregir:
            'Ada galat yang belum dikoreksi (baca: {lectura}, tulis: {escritura}).',
          prediccion_fallo: 'Disk memprediksi akan gagal (SMART).',
          desgaste: 'Keausan {desgaste}% (ambang: {umbral}%).',
          temperatura: 'Suhu {temperatura} °C (batas: {limite} °C).',
          errores_corregidos_suben:
            'Galat baca yang dikoreksi meningkat dibandingkan pembacaan sebelumnya (total {cantidad}).',
        },
        contadores: {
          repuesto: 'Cadangan tersedia (NVMe)',
          usoVida: 'Masa pakai terpakai (NVMe)',
          erroresMedio: 'Kesalahan media dan integritas (NVMe)',
          datosLeidos: 'Total data dibaca (NVMe)',
          apagados: 'Pemadaman tidak aman (NVMe)',
          temperatura: 'Suhu',
          desgaste: 'Keausan',
          lecturaCorregidos: 'Galat baca yang dikoreksi',
          lecturaNoCorregidos: 'Galat baca yang belum dikoreksi',
          escrituraCorregidos: 'Galat tulis yang dikoreksi',
          escrituraNoCorregidos: 'Galat tulis yang belum dikoreksi',
          horas: 'Jam menyala',
          prediccion: 'Prediksi kegagalan',
        },
        noDisponible: 'Tidak tersedia',
        noDisponibleMotivo: 'Tidak tersedia ({motivo})',
        motivoSin: {
          admin: 'memerlukan izin administrator',
          bus: 'jenis koneksi ini (USB atau RAID) tidak menyediakan penghitung',
          no_soportado: 'disk atau pengendalinya tidak mendukungnya',
          no_leidos: 'Windows tidak mengembalikan nilai',
        },
        prediccionSin: {
          sin_acceso: 'memerlukan izin administrator',
          no_disponible: 'komputer ini tidak menyediakannya',
        },
        prediccionSinFallo: 'Tidak ada kegagalan yang diperkirakan',
        prediccionFallo: 'Kegagalan diperkirakan',
        bienSoloEstado: 'Baik (hanya status yang dilaporkan Windows)',
        noAplicaHdd: 'Tidak berlaku (HDD)',
        ultimoDatoAdmin: 'Data terakhir dengan izin administrator: {fecha}',
        ultimoDatoContadores: 'Data terakhir dari penghitung: {fecha}',
        horasValor: '{n} jam',
        criterios: {
          titulo: 'Bagaimana penilaian ditentukan?',
          critico:
            'Kritis: Windows melaporkan status Warning atau Unhealthy atau kegagalan operasional, ada galat yang belum dikoreksi, atau disk memprediksi kegagalan.',
          atencion:
            'Perlu perhatian: keausan {desgaste}% atau lebih, suhu di atas batas maksimum pabrikan (jika tidak ada, {ssd} °C atau lebih pada SSD dan NVMe, {hdd} °C atau lebih pada HDD), atau galat baca yang dikoreksi meningkat dibandingkan pembacaan sebelumnya.',
          bien: 'Baik: status Healthy dan tidak ada hal di atas.',
          noDisponible:
            'Tidak tersedia: Windows tidak memberikan data yang cukup tentang disk tersebut.',
        },
        sinAdmin: {
          titulo: 'Sebagian data hanya terlihat oleh administrator',
          texto:
            'Windows memberikan suhu, jam pemakaian, dan kesalahan baca hanya kepada program dengan izin administrator. Itulah sebabnya «Kinerja» dan data lain tampil sebagai «Tidak tersedia». Ini bukan kerusakan disk.',
          conocido:
            'Tanpa izin tersebut tetap diketahui: model, jenis, koneksi, ukuran, partisi, dan status kesehatan (di atas).',
        },
        leidoAdmin: 'Data dibaca dengan izin administrator.',
        requiereAdminAviso:
          'Sebagian data memerlukan izin administrator. Anda dapat membacanya dengan tombol di atas: Windows baru akan meminta izin Anda saat itu.',
        nota: 'Pembacaan ini hanya panduan, bukan jaminan: tanda yang baik tidak mencegah kegagalan. Simpan cadangan untuk data yang penting.',
        privacidad: 'Nomor seri dan pengenal unik tidak dibaca maupun ditampilkan.',
      },
      eventosDisco: {
        titulo: 'Peristiwa disk',
        intro: 'Catatan log System Windows tentang disk dalam {dias} hari terakhir. Hanya baca.',
        actualizar: 'Muat ulang peristiwa',
        copiar: 'Salin peristiwa',
        copiado: 'Peristiwa disalin',
        vacio: 'Tidak ada peristiwa disk dalam {dias} hari terakhir.',
        sinDisco: 'Disk tidak disebutkan',
        disco: 'Disk {n}',
        unidad: 'Drive {u}',
        gravedad: {
          info: 'Informasi',
          aviso: 'Peringatan',
          critico: 'Kritis',
        },
        explicaciones: {
          disco_7: 'Disk memiliki blok yang rusak.',
          disco_11: 'Pengendali mendeteksi galat pada disk.',
          disco_51: 'Terjadi galat pada disk saat operasi paging.',
          disco_52: 'Disk memprediksi bahwa ia akan gagal.',
          disco_55: 'Kerusakan terdeteksi pada sistem berkas sebuah drive.',
          disco_129: 'Windows harus mengatur ulang pengendali disk karena tidak merespons.',
          disco_98: 'Windows memeriksa volume dan kondisinya baik.',
          disco_140: 'Sistem tidak dapat menulis data ke log transaksi volume; data dapat rusak.',
          disco_153: 'Sebuah operasi disk gagal dan dicoba ulang.',
          disco_157: 'Disk terlepas secara tak terduga.',
        },
        tope: 'Paling banyak {n} peristiwa ditampilkan.',
        cabeceraCopia: 'Peristiwa disk ({dias} hari terakhir)',
      },
      equipo: {
        titulo: 'Komputer saya',
        copiarResumen: 'Salin ringkasan',
        resumenCopiado: 'Ringkasan disalin',
        privacidad: 'Ringkasan tidak memuat nomor seri atau pengenal unik.',
        desconocido: 'tidak diketahui',
        sinGpu: 'Tidak terdeteksi',
        so: 'Sistem operasi',
        cpu: 'Prosesor',
        ram: 'Memori RAM',
        gpu: 'Kartu grafis',
        placa: 'Motherboard',
        disco: 'Drive {u}',
        compilacion: 'build {n}',
        nucleosHilos: '{n} inti, {h} thread',
        ramDetalle: 'total {total}, kosong {libre}',
        vram: '{v} VRAM',
        discoDetalle: '{libre} kosong dari {total}',
        ssd: 'SSD',
        nvme: 'SSD NVMe',
        hdd: 'HDD',
        resumenTitulo: 'Ringkasan komputer · WolfCore Dev {v}',
        resumenTituloSinVersion: 'Ringkasan komputer · WolfCore Dev',
      },
    },
    infoArchivo: {
      tipos: {
        excel: 'Lembar kerja',
        word: 'Dokumen teks',
        powerpoint: 'Presentasi',
        pdf: 'Dokumen PDF',
        imagen: 'Gambar',
        audio: 'Audio',
        video: 'Video',
        comprimido: 'Berkas terkompresi',
        codigo: 'Kode',
        texto: 'Teks',
        ejecutable: 'Program atau skrip',
        basedatos: 'Basis data',
        carpeta: 'Folder',
        otro: 'Berkas',
      },
      cambiar: 'Ganti berkas',
      sueltaOtro: 'Atau jatuhkan berkas atau folder lain di sini.',
      zona: 'Letakkan file atau folder di sini untuk melihat informasinya. Hanya dibaca: tidak ada yang diubah.',
      soltarEnVentana: 'Lepaskan untuk melihat informasinya',
      ruta: 'Jalur',
      mime: 'Jenis MIME',
      creado: 'Dibuat',
      accedido: 'Terakhir diakses',
      atributos: 'Atribut',
      soloLectura: 'Hanya-baca',
      oculto: 'Tersembunyi',
      ninguno: 'Tidak ada',
      dimensiones: 'Dimensi',
      sensible: 'File sensitif: rinciannya ditampilkan, isinya tidak pernah.',
      esArchivo: 'File',
      esCarpeta: 'Folder',
      tamanoTotal: 'Ukuran total',
      archivos: 'File',
      carpetas: 'Subfolder',
      analizando: 'Menganalisis folder…',
      cancelar: 'Batal',
      cancelado: 'Analisis dibatalkan.',
      abrirDisco: 'Buka di Penggunaan disk',
      incompleto:
        'Beberapa item tidak dihitung: tautan, akses ditolak, atau folder yang terlalu besar.',
      raizUnidadTitulo: 'Analisis seluruh drive?',
      raizUnidadTexto:
        'Anda akan menganalisis {ruta}, yaitu satu drive penuh. Prosesnya bisa memakan waktu lama karena membaca seluruh isinya. Lanjutkan?',
      raizUnidadAnalizar: 'Analisis',
    },
    chmod: {
      permisos: 'Izin',
      propietario: 'Pemilik',
      grupo: 'Grup',
      otros: 'Lainnya',
      leer: 'Baca (r)',
      escribir: 'Tulis (w)',
      ejecutar: 'Eksekusi (x)',
      especiales: 'Bit khusus',
      setuid: 'setuid: berjalan dengan izin pemilik',
      setgid:
        'setgid: berjalan dengan izin grup; pada folder, apa pun yang baru dibuat di dalamnya mewarisi grup',
      sticky: 'sticky: hanya pemilik yang dapat menghapus di dalam folder',
      habituales: 'Nilai umum',
      octal: 'Oktal',
      simbolico: 'Simbolis',
      octalInvalido: 'Masukkan 3 atau 4 digit dari 0 sampai 7 (misalnya 755).',
      simbolicoInvalido: 'Masukkan 9 karakter seperti rwxr-xr-x.',
      ejemplo: 'Contoh',
      archivo: 'Nama berkas',
      archivoPorDefecto: 'file',
      nota: 'Tidak berlaku di Windows; berguna untuk server Linux dan macOS.',
      avisoOtros:
        'Pengguna mana pun di server dapat mengubahnya: hindari memberi izin tulis kepada «lainnya».',
    },
    lista: {
      ...p8Id.lista,
      terminalRemota: terminalRemotaId.lista,
      grabadorTerminal: r21Id.terminal.lista,
      grabadorVoz: r21Id.voz.lista,
      agenda: agendaId.lista.agenda,
      reloj: agendaId.lista.reloj,
      editorPdf: editoresId.lista,
      utilidadesTerminal: piezasTerminalId.lista,
      github: r19Id.githubFicha,
      editarIa: r19Id.editarIaFicha,
      crearImagenes: r19Id.crearImagenesFicha,
      revisarProyecto: r19Id.revisarFicha,
      saludDiscos: {
        nombre: 'Kesehatan disk',
        descripcion: 'Status setiap disk, peristiwanya, dan cara putusan ditentukan.',
      },
      analizadorUrl: {
        nombre: 'Penganalisis URL',
        descripcion:
          'Uraikan URL, ubah parameternya, dan kenali pelacakan serta tautan mencurigakan, semuanya di komputer ini.',
      },
      areaJuego: {
        nombre: 'Area latihan kode',
        descripcion: p11eId.juego.descripcion,
      },
      vozATexto: {
        nombre: 'Suara ke teks',
        descripcion:
          'Transkripsikan audio atau suara Anda dengan whisper.cpp tanpa mengirim apa pun keluar dari komputer ini.',
      },
      textoAVoz: {
        nombre: 'Teks ke suara',
        descripcion:
          'Dengarkan teks dengan suara saraf yang alami dan berjalan di komputer ini lewat sherpa-onnx.',
      },
      imagenATexto: {
        nombre: 'Gambar ke teks (OCR)',
        descripcion:
          'Baca teks pada gambar atau tangkapan layar dengan Tesseract tanpa mengirim apa pun keluar dari komputer ini.',
      },
      descomprimir: {
        nombre: 'Ekstrak arsip',
        descripcion:
          'Buka berkas terkompresi (ZIP, 7z, RAR, tar.gz…), lihat isinya, dan ekstrak dengan perlindungan terhadap arsip berbahaya.',
      },
      wsl: {
        nombre: 'WSL',
        descripcion: 'Distribusi Linux dan terminal di dalamnya.',
      },
      portapapeles: r21Id.portapapeles.lista,
      windowsSandbox: {
        nombre: 'Mesin uji',
        descripcion:
          'Coba sesuatu di mesin sekali pakai yang terhapus saat ditutup. Di Windows memakai Windows Sandbox; di Linux, QEMU; di macOS, UTM atau QEMU.',
      },
      edicionWindows: {
        nombre: 'Home ke Pro',
        descripcion: 'Edisi Windows dan panduan resmi untuk beralih ke Pro.',
      },
      ohMyPosh: {
        nombre: 'Sesuaikan terminal',
        descripcion:
          'Font Nerd Font, tema Oh My Posh, dan tampilan Windows Terminal; panduan untuk Linux dan macOS.',
      },
      chmod: {
        nombre: 'Izin chmod',
        descripcion: 'Kotak centang, oktal, dan simbolis, untuk server Linux dan macOS.',
      },
      inspectorHttp: {
        nombre: 'Inspektur webhook',
        descripcion: 'Menerima dan memeriksa permintaan HTTP dan webhook di alamat lokal.',
      },
      clienteHttp: {
        nombre: 'Klien HTTP',
        descripcion: 'Coba API: permintaan, lingkungan, koleksi, dan riwayat.',
      },
      captura: {
        nombre: 'Tangkapan layar',
        descripcion:
          'Tangkap area, jendela, atau layar dengan editor cepat, atau rekam sebagai video.',
      },
      guiaTuneles: {
        nombre: 'Panduan terowongan',
        descripcion:
          'Cloudflare dan ngrok langkah demi langkah, dengan perintah yang dapat disalin.',
      },
      guiaHttp: {
        nombre: 'Panduan HTTP',
        descripcion: 'Kode status dan metode, dengan pencarian dan contoh.',
      },
      guiaGit: {
        nombre: 'Panduan Git dan GitHub',
        descripcion: 'Perintah dan alur kerja, dengan lab untuk berlatih dengan aman.',
      },
      limpiezaDisco: {
        nombre: 'Pembersihan disk',
        descripcion:
          'Analisis dan hapus berkas sementara serta cache yang dapat dibuat ulang, dengan pratinjau dan konfirmasi.',
      },
      editor: {
        nombre: 'Editor kode',
        descripcion:
          'Edit berkas teks dengan penyorotan sintaks, salinan cadangan, dan penyimpanan terkonfirmasi.',
      },
      compartir: {
        nombre: 'Bagikan folder atau berkas',
        descripcion:
          'Publikasikan folder atau berkas di internet dengan tautan sementara yang hanya baca.',
      },
      miRed: {
        nombre: 'Jaringan saya',
        descripcion:
          'Folder yang dibagikan komputer ini, perangkat di jaringan lokal, dan uji kecepatan. Tanpa kendali jarak jauh.',
      },
      usoDisco: {
        nombre: 'Penggunaan disk',
        descripcion:
          'Apa yang memakan ruang di drive atau folder: pohon, berkas dan folder terbesar, menurut ekstensi.',
      },
      diffCarpetas: {
        nombre: 'Perbandingan folder',
        descripcion:
          'Membandingkan dua folder: hanya di satu, hanya di yang lain, dan berbeda, dengan diff tiap berkas.',
      },
      contrasenas: {
        descripcion:
          'Buat kata sandi yang kuat dan ukur kekuatan kata sandi, tanpa keluar dari komputer.',
      },
      nit: {
        nombre: 'Digit pemeriksa NIT',
        descripcion: 'Hitung digit pemeriksa NIT Kolombia (DIAN) dan salin NIT lengkap.',
      },
      listaComas: {
        nombre: 'Daftar ↔ koma',
        descripcion:
          'Mengubah daftar (satu per baris, seperti kolom Excel) menjadi nilai yang dipisahkan koma untuk SQL, dan sebaliknya.',
      },
    },
    secciones: {
      codigo: 'Kode',
      red: 'Jaringan',
      seguridad: 'Keamanan',
      archivos: 'Berkas dan media',
      sistema: 'Sistem',
    },
    tarjetas: {
      ...p8Id.tarjetas,
      clienteHttp: {
        nombre: 'Klien HTTP',
        descripcion: 'Uji API dan terima webhook: permintaan, koleksi, riwayat, dan inspektur.',
      },
      comparar: {
        nombre: 'Bandingkan',
        descripcion: 'Teks dan folder: perbedaannya berdampingan.',
      },
      qr: {
        nombre: 'QR',
        descripcion: 'Dari teks atau tautan, atau agar orang lain dapat bergabung ke Wi-Fi Anda.',
      },
      guias: {
        nombre: 'Panduan',
        descripcion: 'HTTP, terowongan, dan Git, dengan contoh dan perintah yang dapat disalin.',
      },
    },
    pestanas: {
      ...p8Id.pestanas,
      diff: 'Teks',
      diffCarpetas: 'Folder',
      qr: 'QR',
      qrWifi: 'Wi-Fi',
      clienteHttp: 'Klien',
      inspectorHttp: 'Inspektur webhook',
      guiaHttp: 'HTTP',
      guiaTuneles: 'Terowongan',
      guiaGit: 'Git',
      optimizarWindows: 'Pengaturan',
      inicioWindows: 'Program saat mulai',
      appsWindows: 'Aplikasi Windows',
      servidoresDns: 'Server DNS',
    },
    grabar: {
      ayuda:
        'WolfCore Dev tidak punya perekam sendiri: ia membuka perekam yang sudah ada di sistem Anda. Video disimpan di tempat alat itu menyimpannya.',
      abrir: 'Buka perekam',
      abierta: 'Snipping Tool terbuka. Pilih area layar lalu tekan Mulai.',
      noSePudo:
        'Snipping Tool tidak dapat dibuka dari sini. Gunakan salah satu pintasan di panduan.',
      guiaTitulo: 'Cara merekam di sistem Anda',
      guias: {
        windows: {
          titulo: 'Windows',
          pasos: [
            'Tekan Win + Shift + R untuk merekam dengan Snipping Tool.',
            'Jika Snipping Tool Anda belum diperbarui, tekan Win + Alt + R untuk merekam dengan Xbox Game Bar.',
            'Hentikan rekaman dengan tombol pada bilah yang muncul di bagian atas.',
          ],
        },
        macos: {
          titulo: 'macOS',
          pasos: [
            'Tekan Cmd + Shift + 5 untuk membuka bilah tangkapan.',
            'Pilih untuk merekam seluruh layar atau bagian yang dipilih.',
            'Tekan Rekam dan, untuk mengakhiri, tombol berhenti di bilah menu.',
          ],
        },
        linux: {
          titulo: 'Linux',
          pasos: [
            'Setiap desktop menyertakan perekam: di GNOME, Ctrl + Alt + Shift + R; di KDE, Spectacle.',
            'Jika tidak ada, pasang OBS Studio atau SimpleScreenRecorder dari pengelola paket Anda.',
          ],
        },
      },
    },
    errores: {
      regex: (detalle) => (detalle ? `Ekspresi tidak valid: ${detalle}` : 'Ekspresi tidak valid.'),
      regexDetalle: {
        corchete: 'tanda kurung siku “[” tidak ditutup.',
        parentesis: 'tanda kurung “(” tidak ditutup.',
        parentesisSobra: 'tanda kurung tutup “)” tidak memiliki pembuka.',
        nadaQueRepetir:
          'sebuah pengukur (“*”, “+”, “?”, atau “{}”) tidak memiliki apa pun untuk diulang.',
        barraAlFinal: 'pola tidak boleh diakhiri garis miring terbalik.',
        rangoInvertido: 'rentang dalam kelas karakter terbalik (misalnya “z-a”).',
        cuantificador: 'pengukur “{}” tidak lengkap atau angkanya terbalik.',
        grupo: 'nama atau bentuk grup tidak valid.',
        escape: 'urutan escape garis miring terbalik tidak valid.',
      },
    },
    busqueda: {
      excluir: 'Lewati juga (pisahkan dengan koma)',
      incluirPesadas: 'Sertakan folder berat (node_modules, vendor, .git…)',
      contexto: 'Baris konteks',
      grupoNombres: (n) => `Menurut nama (${n})`,
      grupoContenido: (n) => `Menurut isi (${n})`,
      carpeta: 'folder',
      listaAria: 'Hasil pencarian',
      atajos:
        '↑ ↓ untuk berpindah, Enter untuk membuka di editor, Esc untuk membatalkan atau kembali ke teks.',
      sensible: (n) => `Berkas sensitif: kecocokan di baris ${n} (isinya tidak ditampilkan).`,
      mostrarMas: (n) => `Tampilkan ${n} lagi`,
      linea: (n) => `baris ${n}`,
      sinGrupo: 'Tidak ada hasil di grup ini.',
      topeBytes: 'Batas pembacaan tercapai: persempit pencarian.',
    },
    compartir: {
      instaladores:
        'Program dan penginstal (.exe, .msi) juga dibagikan meski lebih dari 8 MB, jika isinya memang demikian.',
      navegadorBloquea:
        'Chrome, Edge, dan SmartScreen dapat memperingatkan atau memblokir unduhan program (.exe, .msi) dari alamat yang kurang dikenal: ini perlindungan di peramban pengunduh, bukan kerusakan. Pengunduh dapat memilih «Simpan», atau Anda dapat mengirim program di dalam .zip.',
      clave: {
        pedir: 'Minta nama pengguna dan kata sandi selain tautan',
        usuario: 'Nama pengguna',
        clave: 'Kata sandi',
        generar: 'Buat yang lain',
        copiar: 'Salin kata sandi',
        ayuda:
          'Siapa pun yang membuka tautan akan melihat kotak peramban yang meminta data ini. Data dikirim terenkripsi melalui terowongan (HTTPS) dan WolfCore Dev tidak pernah menuliskannya ke log. Bagikan lewat saluran lain, bukan bersama tautan.',
      },
      explicacionResumen:
        'Memublikasikan folder atau berkas ke internet, hanya-baca dan dengan tautan sementara',
      explicacion:
        'Memublikasikan folder atau berkas dari komputer ini di internet dengan tautan sementara. Hanya baca: siapa pun yang memiliki tautan dapat melihat dan mengunduh, tetapi tidak dapat mengunggah atau mengubah apa pun. Tautan membawa kode rahasia, kedaluwarsa pada waktu yang Anda pilih, dan ditutup saat Anda keluar dari WolfCore Dev. Berkas .env, kunci, folder .git, dan situs dengan data nyata tidak pernah dibagikan.',
      eleccion: 'Yang dibagikan',
      elegirCarpeta: 'Pilih folder…',
      elegirArchivo: 'Pilih berkas…',
      elegido: 'Terpilih',
      duracion: 'Hentikan berbagi dalam',
      duraciones: { m15: '15 menit', h1: '1 jam', h4: '4 jam', h24: '24 jam', d7: '7 hari' },
      recibir: {
        subcarpeta:
          'Akan disimpan di subfolder baru yang kosong («Recibidos» dengan tanggal dan jam) di dalamnya, tidak pernah di samping isi yang sudah ada.',
        neutralizado: 'Diganti nama menjadi .txt',
        neutralizadoAyuda:
          'Windows akan membuka atau menafsirkannya hanya dengan melihat foldernya (pintasan, desktop.ini…): ditambahkan .txt agar tidak melakukan apa pun.',
        sinEspacio:
          'Sebuah unggahan ditolak karena ruang kosong di disk tidak cukup (selalu disisakan 1 GB atau 5%).',
        avisoTunel:
          'Terowongan bisa membatasi setiap kiriman: dengan Cloudflare cepat, file di atas sekitar 100 MB bisa gagal walaupun batasnya lebih besar.',
        resumen:
          'Menerbitkan folder atau file dengan tautan sementara, atau menerima file dari orang lain',
        explicacion:
          'Dengan “Terima file”, tautan membuka halaman unggah: siapa pun yang memilikinya dapat mengirim file ke folder yang Anda pilih, hingga batas yang Anda tetapkan. Nama dibersihkan, tidak ada yang ditimpa, setiap file ditandai berasal dari internet (Windows memperlakukannya sehati-hati unduhan) dan jenis yang dapat dieksekusi ditandai. Penerimaan juga kedaluwarsa dan ditutup saat Anda keluar dari WolfCore Dev.',
        duracion: 'Berhenti menerima dalam',
        dejar: 'Berhenti menerima',
        cierreAyuda:
          'Ditutup otomatis saat kedaluwarsa atau saat batas total penuh. Jika masih ada ruang tetapi file berikutnya tidak muat, tetap terbuka hingga kedaluwarsa atau Anda menutupnya.',
        sinMarca: 'Tanpa tanda internet',
        activar: 'Terima file alih-alih membagikan',
        aviso:
          'Siapa pun yang memiliki tautan dapat mengunggah file ke folder yang Anda pilih, hingga batas yang Anda tetapkan. Yang masuk bisa membawa virus: jangan buka apa pun yang tidak Anda harapkan, terutama yang ditandai dapat dieksekusi.',
        destino: 'Folder tujuan',
        elegirDestino: 'Pilih folder tujuan…',
        topeArchivo: 'Batas per file (MB)',
        topeTotal: 'Batas total (MB)',
        topesAyuda:
          'Saat batas total atau waktu kedaluwarsa tercapai, penerimaan ditutup otomatis. Nama dibersihkan dan tidak ada yang ditimpa: jika sudah ada, ditambahkan (1), (2)…',
        topeInvalido: 'Batas per file tidak boleh lebih besar dari batas total.',
        iniciar: 'Terima…',
        vacioTitulo: 'Tidak sedang menerima file',
        vacioTexto:
          'Pilih folder tempat kiriman akan disimpan. Tidak ada yang dibuka sampai Anda mengonfirmasi.',
        confirmarTitulo: 'Terima file dari internet',
        confirmarPregunta: 'Buka halaman unggah di internet?',
        confirmarAviso: (dur: string, total: string) =>
          `Selama ${dur} sejak tautan siap, siapa pun yang memiliki tautan dapat mengunggah hingga ${total} ke folder ini.`,
        confirmarBoton: 'Buka halaman unggah',
        activa: 'Menerima file',
        contador: (archivos: number, recibido: string, total: string) =>
          `File: ${archivos} · ${recibido} dari ${total}`,
        porArchivo: (max: string) => `hingga ${max} per file`,
        abrirCarpeta: 'Buka folder',
        recibidos: 'File yang diterima',
        vacioRecibidos: 'Belum ada yang masuk.',
        ejecutable: 'Dapat dieksekusi',
        ejecutableAyuda:
          'File yang ditandai dapat dieksekusi bisa menjalankan kode saat dibuka: buka hanya jika Anda mengharapkannya dan memercayai pengirimnya.',
        col: { hora: 'Waktu', nombre: 'Nama', tamano: 'Ukuran' },
        finTope: 'Batas tercapai: halaman unggah dan terowongan ditutup.',
        venceFecha: (cuando: string, restan: string) => `Kedaluwarsa pada ${cuando} (${restan})`,
      },
      tunel: 'Terowongan',
      tuneles: {
        'cloudflare-rapido': 'Cloudflare (cepat, tanpa akun)',
        ngrok: 'ngrok (dengan token Anda)',
      },
      ngrokSinToken: 'ngrok membutuhkan token Anda: simpan di opsi terowongan sebuah situs.',
      compartir: 'Bagikan…',
      modo: {
        enlace: 'Tautan (tunnel)',
        ftp: 'Jaringan lokal lewat FTP',
        activo: 'Aktif',
        irFtp: 'Bagikan di jaringan lokal lewat FTP',
      },
      ftp: {
        avisoTitulo: 'FTP tidak dienkripsi',
        aviso:
          'Nama pengguna, kata sandi, dan file dikirim tanpa enkripsi di jaringan: siapa pun di dalamnya bisa melihatnya. Gunakan hanya di jaringan tepercaya (rumah atau kantor). Untuk internet atau jaringan publik, gunakan tautan dengan tunnel.',
        explicacion:
          'Membuka server FTP hanya selama berbagi, dengan nama pengguna dan kata sandi baru untuk kali ini. Komputer di jaringan lokal Anda terhubung dengan klien FTP (FileZilla, WinSCP, atau File Explorer).',
        soloLectura:
          'Secara bawaan hanya-baca: bisa dilihat dan diunduh, tetapi tidak ada yang bisa diubah atau dihapus.',
        permitirSubir: 'Izinkan mengunggah file',
        permitirSubirAyuda:
          'Unggahan masuk ke subfolder baru «Recibidos …» di dalam folder yang dibagikan: dengan nama aman, tanpa menimpa apa pun, ditandai sebagai berasal dari komputer lain, dan dalam batas berikut. Tidak ada yang dihapus atau diganti namanya.',
        subirSoloCarpeta: 'Untuk mengizinkan unggahan, bagikan sebuah folder.',
        iniciar: 'Bagikan lewat FTP…',
        abriendo: 'Membuka FTP…',
        activa: 'Dibagikan di jaringan lokal lewat FTP',
        direccion: 'Alamat',
        copiarDireccion: 'Salin alamat FTP',
        usuario: 'Pengguna',
        clave: 'Kata sandi',
        mostrarClave: 'Tampilkan',
        ocultarClave: 'Sembunyikan',
        qr: 'Kode QR alamat FTP',
        qrAviso: 'Hanya berisi alamat: kata sandi diketik saat terhubung.',
        ayudaCliente:
          'Di komputer lain, buka alamat di File Explorer atau klien FTP (mode pasif), lalu ketik nama pengguna dan kata sandi. Jika Windows menanyakan firewall, izinkan hanya jaringan pribadi.',
        subidaEn: (carpeta: string) => `Unggahan bisa ke folder «${carpeta}».`,
        confirmarTitulo: 'Bagikan di jaringan lokal lewat FTP?',
        confirmarPregunta: 'Komputer di jaringan lokal Anda akan bisa melihat dan mengunduh ini:',
        confirmarAviso: (duracion: string) =>
          `Siapa pun yang punya nama pengguna dan kata sandi bisa terhubung selama ${duracion}. FTP tidak dienkripsi: gunakan hanya di jaringan tepercaya. Anda bisa berhenti berbagi lebih awal.`,
        confirmarAvisoSubir: (duracion: string, total: string) =>
          `Siapa pun yang punya nama pengguna dan kata sandi bisa terhubung selama ${duracion} dan mengunggah hingga ${total}. FTP tidak dienkripsi: gunakan hanya di jaringan tepercaya. Anda bisa berhenti berbagi lebih awal.`,
        confirmarBoton: 'Bagikan lewat FTP',
        fin: {
          vencio: 'FTP ditutup: waktunya habis.',
          tope: 'FTP ditutup: batas penerimaan tercapai.',
        },
        finRed:
          'FTP ditutup: komputer berganti jaringan (IP lokal lain) dan alamatnya tidak berlaku lagi. Bagikan lagi untuk mendapatkan yang baru.',
        entradaBloqueada: 'Alamat diblokir 15 menit karena terlalu banyak percobaan',
        intrusoPasv: 'Komputer lain mencoba memakai kanal data (diputus)',
        posibleIncompleto:
          'FTP tidak memberi tahu ukuran total: jika komputer lain terputus di tengah jalan, berkas bisa tidak lengkap. Bandingkan ukurannya dengan aslinya.',
        registroAyuda:
          'Login, unduhan, dan unggahan dari komputer di jaringan Anda (kata sandi tidak pernah dicatat).',
        registroVacio: 'Belum ada yang terhubung.',
        entrada: 'Login',
        entradaFallida: 'Login ditolak',
        vacio: {
          titulo: 'Tidak ada yang dibagikan lewat FTP',
          texto: 'Pilih folder atau file untuk dibagikan dengan komputer di jaringan lokal Anda.',
        },
      },
      sinFtp:
        'FTP tidak dibagikan melalui terowongan: tidak terenkripsi dan terowongan hanya membawa HTTP.',
      vacio: {
        titulo: 'Tidak ada yang dibagikan',
        texto:
          'Pilih folder atau berkas untuk mendapatkan tautan publik sementara. Tidak ada yang dipublikasikan sampai Anda mengonfirmasinya.',
      },
      grandes:
        'Berkas teks atau berkas bertipe tidak dikenal yang lebih besar dari 8 MB tidak dibagikan karena tidak dapat diperiksa sepenuhnya; gambar, audio, video, dan paket (zip, 7z, gz, pdf) dibagikan. Ditandai pada daftar.',
      comprimidos:
        'Berkas terkompresi (.zip, .7z, .gz) dibagikan apa adanya, tanpa melihat isinya: jika berisi berkas .env atau kunci, semuanya ikut dipublikasikan.',
      confirmar: {
        titulo: 'Bagikan di internet',
        pregunta: 'Publikasikan ini di internet?',
        rutaReal: 'Jalur sebenarnya (tautan diselesaikan)',
        ruta: 'Jalur persis',
        aviso: (dur) =>
          `Ini akan publik di internet selama ${dur} sejak tautan siap. Siapa pun yang memiliki tautan dapat melihat dan mengunduh apa yang dibagikan.`,
        boton: 'Bagikan di internet',
      },
      abriendo: 'Membuka terowongan…',
      activa: 'Sedang dibagikan',
      enlace: 'Tautan publik',
      copiar: 'Salin tautan',
      qr: 'Kode QR tautan',
      vence: (hasta, restan) => `Kedaluwarsa pada ${hasta} (${restan})`,
      restan: (min) => (min <= 1 ? 'kurang dari 1 menit' : `${min} mnt`),
      dejar: 'Hentikan berbagi',
      fin: {
        vencio: 'Waktu habis: server dan terowongan ditutup.',
        tunel: 'Terowongan tertutup dan pembagian berhenti.',
      },
      registro: {
        titulo: 'Akses',
        ayuda: '200 terbaru, hanya di memori. Tidak pernah menampilkan kode rahasia tautan.',
        vacioTitulo: 'Belum ada akses',
        vacioTexto: 'Setiap kali seseorang membuka tautan, akan muncul di sini.',
        col: { hora: 'Waktu', ip: 'IP', ruta: 'Jalur', codigo: 'Kode' },
        sinPermiso: '(tanpa kode yang benar)',
      },
    },
    miRed: {
      conexion: {
        titulo: 'Koneksi Anda',
        ayuda:
          'Cara komputer ini terhubung ke jaringan. Dibaca dari komputer ini tanpa mengirim apa pun ke jaringan.',
        leyendo: 'Membaca koneksi…',
        sinConexion: 'Tidak ada koneksi: tidak ada adaptor yang terhubung ke jaringan.',
        tipos: {
          wifi: 'Wi-Fi',
          ethernet: 'Ethernet',
          vpn: 'VPN atau terowongan',
          otro: 'Koneksi lain',
        },
        enUso: 'Sedang dipakai',
        copiarIp: 'Salin IP',
        velocidad: 'Kecepatan tautan',
        redWifi: 'Jaringan Wi-Fi',
        red: 'Jaringan',
        mascara: 'Subnet mask',
        ipv6Local: 'IPv6 link-local',
        puerta: 'Gateway default',
        dns: 'Server DNS',
        asignacion: 'Penetapan',
        dhcp: 'Otomatis (DHCP)',
        fija: 'Statis (manual)',
        vence: (fecha: string) => `sewa hingga ${fecha}`,
        perfil: 'Profil jaringan',
        masDetalles: 'Detail lainnya',
        adaptador: 'Adaptor',
        mac: 'Alamat MAC',
        servidorDhcp: 'Server DHCP',
        obtenida: 'Sewa diperoleh',
        otras: (cantidad: number) => `Koneksi aktif lainnya (${cantidad})`,
        sinSalida: 'Tidak ada jalur ke jaringan melalui adaptor ini',
        ipPublica: 'IP publik',
        verIpPublica: 'Lihat IP publik',
        ayudaIpPublica:
          'Saat diklik, layanan eksternal (api.ipify.org) ditanya IP apa yang terlihat untuk Anda di internet. Tidak disimpan.',
      },
      explicacionResumen:
        'Lihat jaringan Anda tanpa mengendalikan komputer mana pun: hanya membaca dan menanyakan',
      explicacion:
        'Lihat jaringan Anda tanpa mengendalikan perangkat apa pun: folder yang dibagikan komputer ini, perangkat di jaringan lokal, dan uji kecepatan. Hanya membaca dan menanyakan: tidak ada kendali jarak jauh, desktop jarak jauh, atau eksekusi di perangkat lain.',
      carpetas: {
        titulo: 'Folder yang dibagikan komputer ini',
        ayuda:
          'Apa yang dapat dibuka perangkat lain di jaringan pada komputer ini. Berbagi administratif Windows (C$, ADMIN$, IPC$) disembunyikan dan tidak dapat dihapus dari sini.',
        mostrarAdministrativas: 'Tampilkan berbagi administratif',
        administrativa: 'Administratif',
        col: {
          nombre: 'Nama',
          ruta: 'Folder',
          descripcion: 'Deskripsi',
          usuarios: 'Koneksi',
          acciones: 'Tindakan',
        },
        dejar: 'Hentikan berbagi',
        vacioTitulo: 'Tidak ada folder yang dibagikan',
        vacioTexto: 'Tidak ada folder di komputer ini yang dibagikan di jaringan.',
        confirmar: {
          titulo: 'Hentikan berbagi folder',
          pregunta: (nombre: string) => `Hentikan berbagi “${nombre}”?`,
          efecto:
            'Perangkat lain tidak akan lagi melihat folder ini. File di dalamnya tidak dihapus atau dipindahkan.',
          uac: 'Memerlukan izin administrator: Windows akan menampilkan pemberitahuan Kontrol Akun Pengguna (UAC) yang harus Anda setujui. Jika Anda membatalkannya atau tidak menjawab tepat waktu, tidak ada yang diubah.',
          entiendo:
            'Saya memahami bahwa izin administrator akan diminta dan folder tidak akan dibagikan lagi.',
          boton: 'Lanjutkan',
        },
        resultado: {
          quitada: (nombre: string) => `“${nombre}” tidak lagi dibagikan.`,
          cancelado: 'Pemberitahuan Windows dibatalkan: tidak ada yang diubah.',
          tiempo: 'Waktu untuk menyetujui pemberitahuan Windows habis: tidak ada yang diubah.',
        },
      },
      equipos: {
        copiarIp: 'Salin IP',
        origen: {
          dns: 'Nama dari DNS terbalik',
          netbios: 'Nama dari NetBIOS',
          mdns: 'Nama dari mDNS',
          este_equipo: 'Nama komputer ini',
        },
        estado: {
          enLinea: 'Online',
          soloArp: 'Terlihat di tabel ARP',
          esteEquipo: 'Komputer ini',
          puerta: 'Gateway',
          desconocido: 'Tidak dikenal',
          suyo: 'Milik Anda',
          ayudaSoloArp:
            'Komputer ini baru saja berkomunikasi dengannya, tetapi ia tidak menjawab ping: mungkin mati atau tidak merespons.',
        },
        titulo: 'Perangkat di jaringan lokal',
        ayuda:
          'Pembacaan menggunakan tabel ARP komputer ini (perangkat yang sudah pernah berkomunikasi dengannya): berlangsung seketika dan tidak mengirim apa pun ke jaringan.',
        leer: 'Baca jaringan',
        redActiva: 'Jaringan aktif',
        perfil: {
          privado: 'jaringan pribadi',
          publico: 'jaringan publik',
          dominio: 'jaringan domain',
          desconocido: 'profil tidak diketahui',
        },
        publica:
          'Di jaringan publik, perangkat lain tidak dijelajahi. Untuk mengubah jaringan menjadi Pribadi di Windows: Pengaturan › Jaringan & internet › Properti › Profil jaringan.',
        tunel:
          'Jaringan aktif adalah VPN atau terowongan, sehingga perangkat lain tidak dijelajahi.',
        ipEsteEquipo: 'IP perangkat ini',
        perfilDesconocido:
          'Tidak dapat memeriksa apakah jaringan ini pribadi atau publik, sehingga perangkat lain tidak dijelajahi.',
        sinRed: 'Tidak ada jaringan pribadi aktif untuk dijelajahi.',
        escanear: 'Cari perangkat',
        progreso: (hechos: number, total: number) =>
          `${hechos} dari ${total} alamat telah diperiksa…`,
        escaneoListo: (cantidad: number, red: string) =>
          `Pencarian di ${red} selesai: ${cantidad} perangkat dalam daftar.`,
        escaneoCancelado: (hechos: number, total: number) =>
          `Pencarian dibatalkan setelah memeriksa ${hechos} dari ${total} alamat.`,
        vacioTitulo: 'Tidak ada perangkat untuk ditampilkan',
        vacioTexto:
          'Klik “Baca jaringan” untuk melihat perangkat yang sudah dikenal komputer ini tanpa mengirim apa pun ke jaringan. Jika sudah membacanya, coba “Cari perangkat”.',
        col: {
          estado: 'Status',
          ip: 'Alamat IP',
          nombre: 'Nama',
          mac: 'MAC',
          fabricante: 'Produsen',
        },
        ping: 'Kirim ping',
        verCarpetas: 'Lihat folder',
        ayudaDesconocido:
          'Anda belum menandainya sebagai milik Anda: bisa jadi penyusup di jaringan Anda.',
        esMio: 'Ini milik saya',
        quitarConocido: 'Hapus dari perangkat saya',
        alias: 'Alias',
        aliasTitulo: 'Beri nama perangkat ini',
        aliasAyuda:
          'Nama untuk mengenalinya di daftar (mis. «Ponsel Ana» atau «TV ruang tamu»). Hanya Anda yang melihatnya, di komputer ini.',
        bloquear: 'Blokir di router saya',
        guiaBloqueo: {
          titulo: 'Blokir perangkat ini di router Anda',
          intro:
            'Cara andal untuk mengusir penyusup adalah lewat panel router Anda, yang memang milik Anda: dengan begitu ia benar-benar di luar, bukan hanya selama perangkat Anda menyala. WolfCore Dev tidak memutus koneksi perangkat lain (itu akan menjadi serangan); pemblokiran yang sesungguhnya dilakukan oleh router.',
          pasos: [
            'Salin alamat MAC perangkat dengan tombol di bawah.',
            'Buka panel router Anda. Biasanya meminta nama pengguna dan kata sandi, yang ada di stiker pada router itu sendiri.',
            'Cari «Kontrol akses», «Penyaringan MAC», atau daftar perangkat yang terhubung.',
            'Tambahkan MAC itu ke daftar blokir, atau ubah kata sandi Wi-Fi (WPA2/WPA3) agar perangkat tak dikenal tidak masuk lagi.',
          ],
          abrir: 'Buka router',
          copiarMac: 'Salin MAC',
          sinRouter: 'Router jaringan ini tidak ada dalam daftar. Baca jaringan lagi.',
          cerrar: 'Mengerti',
        },
        confirmar: {
          nombres:
            'Untuk mengetahui namanya, kueri nama (DNS, NetBIOS, dan mDNS) hanya dikirim ke komputer yang ditemukan. Maksimal 16 sekaligus dan 40 alamat per detik.',
          titulo: 'Cari perangkat di jaringan Anda',
          texto: (red: string, cantidad: number) =>
            `Satu ping akan dikirim ke masing-masing dari ${cantidad} alamat di ${red}, satu per satu dan dengan kecepatan terbatas, untuk menemukan perangkat.`,
          adaptador: (nombre: string) => `Adapter jaringan: ${nombre}.`,
          limites:
            'Hanya jaringan pribadi aktif Anda yang dijelajahi (paling banyak 254 alamat). Tidak ada port yang diuji dan tidak ada perangkat yang diakses. Anda dapat membatalkan kapan saja.',
          boton: 'Cari perangkat',
        },
      },
      ping: {
        resultado: (recibidos: number, enviados: number, media: number) =>
          `${recibidos} dari ${enviados} balasan · rata-rata ${media} md`,
        sinRespuesta: (enviados: number) => `0 dari ${enviados} · tidak ada balasan`,
      },
      recursos: {
        titulo: (ip: string) => `Folder yang dibagikan ${ip}`,
        vacio: 'Perangkat ini tidak membagikan folder yang terlihat.',
        ayuda:
          'Folder dibuka di File Explorer. Jika perangkat meminta nama pengguna dan kata sandi, yang memintanya adalah Windows, bukan aplikasi ini.',
        abrir: 'Buka',
        fallo: {
          denegado: 'Perangkat tidak menampilkan foldernya tanpa kredensial.',
          inaccesible: 'Tidak dapat terhubung ke perangkat.',
          error: 'Folder perangkat tersebut tidak dapat ditanyakan.',
        },
      },
      velocidad: {
        titulo: 'Uji kecepatan',
        ayuda: (mb: number) =>
          `Mengukur latensi, kecepatan unduh, dan kecepatan unggah koneksi internet Anda. Menggunakan sekitar ${mb} MB data.`,
        nota: 'Uji ini mengukur kecepatan koneksi Anda yang sebenarnya saat ini, terhadap Cloudflare. Hasilnya bisa lebih rendah daripada paket yang Anda beli dari penyedia (50, 100 atau 200 Mb): Wi-Fi, waktu dalam sehari, dan perangkat lain yang terhubung memengaruhinya. Sebagai pembanding, sambungkan komputer dengan kabel.',
        medir: 'Ukur kecepatan',
        fases: {
          latencia: 'Mengukur latensi…',
          bajada: 'Mengukur kecepatan unduh…',
          subida: 'Mengukur kecepatan unggah…',
        },
        latencia: 'Latensi',
        bajada: 'Unduh',
        subida: 'Unggah',
        cancelada: 'Pengukuran dibatalkan: yang ditampilkan adalah hasil hingga saat itu.',
        incompleta: 'Salah satu pengukuran mencapai batas waktu: nilai tersebut hanya perkiraan.',
        confirmar: {
          titulo: 'Ukur kecepatan',
          texto: (bajada: number, subida: number, total: number) =>
            `Sekitar ${bajada} MB akan diunduh dan sekitar ${subida} MB akan diunggah ke Cloudflare (speed.cloudflare.com): total sekitar ${total} MB data. Jika koneksi Anda memiliki batas kuota, perhatikan pemakaian ini.`,
          privacidad:
            'Tidak ada data Anda yang dikirim: yang diunggah hanyalah angka nol. Anda dapat membatalkan kapan saja.',
          boton: 'Ukur',
        },
      },
    },
    usoDisco: {
      mapa: {
        ayuda:
          'Setiap blok adalah folder atau berkas dan luasnya sebanding dengan ruang yang dipakai. Klik folder untuk masuk, lalu gunakan “Naik satu tingkat” atau jalur di atas untuk kembali. Warna menunjukkan jenis berkas.',
        subir: 'Naik satu tingkat',
        entrar: 'Masuk ke folder ini',
        camino: 'Lokasi Anda',
        sinBloques:
          'Tidak ada yang bisa digambar di sini: folder kosong atau semua isinya sangat kecil.',
        tipos: 'Warna menurut jenis berkas',
        seleccion: (nombre: string, tamano: string, delActual: string, deTotal: string) =>
          `${nombre}: ${tamano} (${delActual} dari folder saat ini, ${deTotal} dari total)`,
        bloque: (nombre: string, tamano: string, porcentaje: string) =>
          `${nombre}, ${tamano}, ${porcentaje}`,
      },
      explicacionResumen:
        'Apa yang memakan ruang: hanya membaca nama dan ukuran, tidak mengubah apa pun',
      explicacion:
        'Menampilkan apa yang memakan ruang di drive atau folder. Hanya membaca nama dan ukuran (tidak pernah isinya), tidak mengikuti tautan atau junction, dan berjalan di proses terpisah. Tidak menghapus, memindahkan, atau mengubah apa pun.',
      unidades: 'Drive',
      unidad: (ruta, etiqueta) => (etiqueta ? `${ruta} ${etiqueta}` : ruta),
      espacioUnidad: (libre, total) => `${libre} kosong dari ${total}`,
      sinUnidades: 'Daftar drive tidak dapat dibaca. Anda dapat memilih folder.',
      elegirCarpeta: 'Pilih folder…',
      analizando: 'Menganalisis…',
      leyendo: 'Membaca',
      progreso: (archivos, carpetas, bytes) => `${archivos} berkas · ${carpetas} folder · ${bytes}`,
      cancelar: 'Batal',
      cancelado: 'Analisis dibatalkan.',
      resumen: (total, archivos, carpetas) =>
        `${total} dalam ${archivos} berkas dan ${carpetas} folder`,
      duracion: (segundos) => `Memakan waktu ${segundos} dtk.`,
      vistas: {
        mapa: 'Peta',
        arbol: 'Pohon',
        carpetas: 'Folder',
        archivos: 'Berkas',
        extensiones: 'Ekstensi',
        barras: 'Batang',
      },
      arbolAyuda:
        'Diurutkan menurut ukuran. Hanya folder dan berkas yang beratnya setidaknya 0,5% dari total yang ditampilkan; sisanya dijumlahkan di “Lainnya”.',
      carpetasAyuda:
        '50 folder dengan bobot sendiri terbesar: bobot berkas yang dimuat langsung, tidak termasuk subfoldernya.',
      archivosAyuda: '50 berkas terbesar.',
      extensionesAyuda:
        '20 ekstensi yang paling banyak memakan ruang; sisanya masuk ke “Ekstensi lain”.',
      col: {
        tipo: 'Jenis',
        uso: 'Pemakaian ruang',
        nombre: 'Nama',
        tamano: 'Ukuran',
        porcentaje: 'Dari total',
        archivos: 'Berkas',
        ruta: 'Jalur',
        extension: 'Ekstensi',
      },
      otros: (n) => `Lainnya (${n} berkas kecil)`,
      sinExtension: '(tanpa ekstensi)',
      otrasExtensiones: 'Ekstensi lain',
      expandir: (nombre) => `Bentangkan ${nombre}`,
      contraer: (nombre) => `Ciutkan ${nombre}`,
      abrir: 'Buka di Explorer',
      copiar: 'Salin jalur',
      denegada: 'Tidak dapat dibaca',
      avisos: {
        enlaces: (n) => `${n} tautan atau junction tidak diikuti dan dihitung sebagai 0.`,
        denegados: (n) =>
          `${n} item tidak dapat dibaca (tanpa izin, atau berubah saat analisis). Tanpa hak administrator beberapa folder sistem tidak dapat dibaca: alat ini tidak memintanya.`,
        enlacesDuros: (n) => `${n} nama tambahan dari berkas hard link tidak dihitung dua kali.`,
        enlacesDurosIncompleto:
          'Hard link-nya begitu banyak hingga registri penuh: total mungkin menghitung sebuah berkas dua kali.',
        truncado: 'Kedalaman maksimum tercapai: beberapa folder tidak dihitung.',
        tamanoLogico:
          'Ukuran bersifat logis (yang dilaporkan tiap berkas), bukan ruang yang dipakai di disk: berkas OneDrive khusus daring, berkas terkompresi, dan berkas jarang dapat berbeda.',
        verEnlaces: 'Tampilkan tautan yang tidak diikuti',
      },
      limpieza: {
        titulo: 'Kosongkan ruang',
        texto:
          'Alat ini hanya mengukur. Untuk menghapus berkas sementara dan cache yang dapat dibuat ulang, atau versi layanan yang tidak terpakai, gunakan yang sudah ada:',
        temporales: 'Pembersihan disk',
        versiones: 'Versi tidak terpakai (Layanan)',
      },
      vacio: {
        titulo: 'Belum ada analisis',
        texto:
          'Pilih drive atau folder untuk melihat apa yang memakan ruang. Tidak ada yang diubah.',
      },
      sinContenido: {
        titulo: 'Tidak ada yang dihitung',
        texto: 'Folder itu tidak memiliki berkas yang dapat dibaca.',
      },
      barras: {
        ayuda:
          'Setiap baris adalah folder atau file di folder saat ini, dari yang terbesar, beserta persentase dan ukurannya. Klik folder (yang bertanda ›) untuk masuk dan gunakan «Naik satu tingkat» atau jalur di atas untuk kembali. Donat hanya merangkum pembagiannya.',
        resto: (n: string, total: string) => `Dan ${n} item lain yang lebih kecil (total ${total})`,
      },
    },
    diffCarpetas: {
      explicacionResumen: 'Membandingkan dua folder tanpa mengubah apa pun di dalamnya',
      explicacion:
        'Membandingkan dua folder tanpa mengubah apa pun di dalamnya: apa yang hanya ada di satu, hanya di yang lain, dan apa yang berbeda. Tidak mengikuti tautan dan berjalan di proses terpisah.',
      carpetaA: 'Folder A',
      carpetaB: 'Folder B',
      elegir: 'Pilih folder',
      sinElegir: 'Belum dipilih',
      comparar: 'Bandingkan',
      comparando: 'Membandingkan…',
      cancelar: 'Batal',
      cancelada: 'Perbandingan dibatalkan.',
      iguales: 'Kedua folder sama.',
      grupoSoloA: 'Hanya di A',
      grupoSoloB: 'Hanya di B',
      grupoDistintos: 'Berbeda',
      grupo: (nombre, n) => `${nombre} (${n})`,
      vacio: 'Tidak ada',
      resumen: (a, b, iguales) => `A: ${a} berkas · B: ${b} berkas · ${iguales} identik`,
      truncado: 'Suatu batas tercapai (berkas, kedalaman, atau ukuran): daftar tidak lengkap.',
      recortado: (mostrados, total) =>
        `Ada lebih banyak berkas daripada yang ditampilkan (${mostrados} dari ${total}).`,
      sinComparar: (n) => `${n} berkas besar dengan ukuran sama tidak dibandingkan menurut isinya.`,
      omitidos: (n) => `${n} tautan, junction, atau item khusus dilewati.`,
      motivoTamano: 'ukuran berbeda',
      motivoContenido: 'ukuran sama, isi berbeda',
      tamano: (a, b) => `A: ${a} · B: ${b}`,
      elegirArchivo: 'Pilih berkas “berbeda” dari daftar untuk melihat perbedaannya.',
      soloEnUno: (lado) => `Berkas ini hanya ada di ${lado}.`,
      cargando: 'Membaca berkas…',
      binario: 'Berkas berbeda, tetapi bukan teks: diff tidak ditampilkan.',
      sensible:
        'Berkas sensitif (.env, kunci, atau data nyata): berbeda, tetapi isinya tidak ditampilkan. Anda dapat membukanya di editor, yang meminta konfirmasi yang diperkuat.',
      tope: (kb) => `Berkas berbeda, tetapi lebih dari ${kb} KB: diff teks tidak ditampilkan.`,
      demasiadoDistinto: 'Berkas begitu berbeda sehingga diff baris demi baris tidak ditampilkan.',
      saltos: {
        lf: 'LF',
        crlf: 'CRLF',
        mixto: 'akhir baris campuran',
        ninguno: 'tanpa akhir baris',
      },
      saltosDistintos: (a, b) => `Akhir baris: A memakai ${a} dan B memakai ${b}.`,
      soloSaltos:
        'Teks baris sama: hanya akhir baris (termasuk yang di akhir berkas) atau BOM yang berubah.',
      resumenArchivo: (agregadas, quitadas) =>
        `${agregadas} baris ditambahkan, ${quitadas} dihapus`,
      truncadoArchivo: 'Hanya baris pertama yang ditampilkan.',
      lineasIguales: (n) => `… ${n} baris identik …`,
      abrirA: 'Buka A di editor',
      abrirB: 'Buka B di editor',
      atajos: '↑ ↓ untuk berpindah, Enter untuk melihat perbedaan, Esc untuk membatalkan.',
      listaAria: (grupo) => `Berkas: ${grupo}`,
      detalleAria: 'Perbedaan berkas',
    },
    clienteHttp: {
      mas: 'Lainnya',
      pestanas: {
        etiqueta: 'Bagian klien HTTP',
        peticion: 'Permintaan',
        coleccion: 'Koleksi',
        historial: 'Riwayat',
        entornos: 'Lingkungan',
      },
      entorno: 'Lingkungan',
      sinEntorno: 'Tanpa lingkungan',
      metodo: 'Metode',
      url: 'URL',
      urlPlaceholder: 'https://api.example.test/path atau {{base}}/path',
      enviar: 'Kirim',
      enviarAtajo: 'Kirim (Ctrl+Enter)',
      cancelar: 'Batal',
      nueva: 'Baru',
      guardar: 'Simpan ke koleksi',
      nombre: 'Nama',
      nombrePlaceholder: 'Nama permintaan',
      guardada: 'Permintaan disimpan',
      ayudaVariables: 'Gunakan {{variable}} untuk mengambil nilai dari lingkungan yang dipilih.',
      secciones: {
        params: 'Parameter',
        cabeceras: 'Header',
        cuerpo: 'Isi',
        auth: 'Autentikasi',
        opciones: 'Opsi',
      },
      par: {
        clave: 'Nama',
        valor: 'Nilai',
        agregar: 'Tambah baris',
        quitar: 'Hapus baris',
        activa: 'Baris aktif',
        falta: 'Nilai rahasia hilang: ketik agar dapat dikirim.',
      },
      cuerpo: {
        tipo: 'Jenis isi',
        ninguno: 'Tidak ada',
        json: 'JSON',
        form: 'Formulir (urlencoded)',
        multipart: 'Multipart (hanya teks)',
        raw: 'Teks mentah',
        tipoContenido: 'Content-Type',
        texto: 'Isi',
        multipartAyuda: 'Hanya kolom teks: tidak ada berkas dari disk yang dikirim.',
      },
      auth: {
        tipo: 'Jenis',
        ninguna: 'Tidak ada',
        bearer: 'Bearer',
        basic: 'Basic',
        apikey: 'Kunci API',
        token: 'Token',
        usuario: 'Pengguna',
        clave: 'Kata sandi',
        nombre: 'Nama header atau parameter',
        en: 'Kirim di',
        cabecera: 'Header',
        query: 'String kueri',
        ayuda:
          'Nilai disimpan terenkripsi oleh sistem; koleksi, riwayat, dan lingkungan hanya menyimpan referensinya.',
      },
      secreto: {
        guardado: 'Tersimpan (terenkripsi). Ketik untuk menggantinya.',
        mostrar: 'Tampilkan',
        ocultar: 'Sembunyikan',
        quitar: 'Hapus',
        valor: 'Nilai tersimpan',
        porNombre: 'Akan disimpan terenkripsi karena namanya tampak seperti rahasia.',
      },
      opciones: {
        plazo: 'Batas waktu (detik)',
        plazoAyuda: 'Dari 1 hingga 120 detik.',
        ignorarCert: 'Abaikan kesalahan sertifikat untuk permintaan ini',
        ignorarAviso:
          'Berbahaya: koneksi tidak lagi diverifikasi. Hanya berlaku untuk permintaan ini dan hostnya. Situs .test WolfCore sudah diverifikasi dengan CA-nya sendiri.',
        limites:
          'Respons hingga 10 MB dan paling banyak 10 pengalihan. Tanpa cookie tersimpan dan tanpa proksi sistem.',
      },
      respuesta: {
        enviando: 'Mengirim…',
        estado: 'Status',
        tiempo: 'Waktu',
        tamano: 'Ukuran',
        cuerpo: 'Isi',
        cabeceras: 'Header',
        redirecciones: 'Pengalihan',
        vacioTitulo: 'Belum ada respons',
        vacioTexto: 'Ketik URL lalu tekan Kirim. Permintaan keluar dari WolfCore Dev.',
        binario: (bytes, tipo) => `Biner ${bytes} byte, jenis ${tipo || 'tidak diketahui'}.`,
        sinCuerpo: 'Respons tidak memiliki isi.',
        truncada: 'Respons melebihi 10 MB: dipotong dan tidak lengkap.',
        parcial: (mostrados) => `Menampilkan ${mostrados} karakter pertama.`,
        sinRedirecciones: 'Tidak ada pengalihan.',
        salto: (n) => `Lompatan ${n}`,
        urlFinal: 'URL akhir',
        certIgnorado: 'Kesalahan sertifikat diabaikan untuk permintaan ini.',
        caWolf: 'Diverifikasi dengan CA WolfCore Dev.',
        copiar: 'Salin isi',
        copiado: 'Isi disalin',
        formato: 'JSON terformat',
        crudo: 'Teks asli',
      },
      curl: {
        copiar: 'Salin sebagai curl',
        incluir: 'Sertakan kredensial',
        incluirAyuda:
          'Jika tidak dicentang, nilai rahasia keluar sebagai <secreto>. Jika dicentang, perintah membawa kredensial yang sebenarnya.',
        copiado: 'Perintah curl disalin',
        importar: 'Impor curl',
        importarTitulo: 'Impor perintah curl',
        importarAyuda:
          'Tempel perintah curl. Hanya dibaca sebagai teks: tidak ada yang dijalankan. Kredensial masuk ke penyimpanan terenkripsi.',
        importarPlaceholder:
          "curl -X POST https://api.example.test/path -H 'Accept: application/json'",
        importarBoton: 'Impor',
        importada: 'Permintaan diimpor ke koleksi',
        avisos: {
          opcion_ignorada: (d) => `Opsi diabaikan: ${d}`,
          archivo_ignorado: (d) => `Berkas di disk tidak dibaca: ${d}`,
          inseguro_ignorado:
            '-k/--insecure diabaikan. Jika Anda membutuhkannya, nyalakan «Abaikan kesalahan sertifikat» secara manual.',
          comando_cortado: 'Apa pun setelah operator shell (|, ;, &, >) diabaikan.',
          sin_evaluar:
            'Teks memuat $(…), backtick, atau variabel shell: tidak dievaluasi dan tetap berupa teks.',
          url_sin_esquema: 'URL tidak memiliki skema: http:// digunakan.',
          varias_urls: (d) => `Satu argumen tambahan diabaikan: ${d}`,
          cabecera_invalida: (d) => `Header tidak valid diabaikan: ${d}`,
          secretos_guardados:
            'Kredensial yang diimpor disimpan terenkripsi; koleksi hanya menyimpan referensinya.',
        },
      },
      coleccion: {
        vacioTitulo: 'Koleksi kosong',
        vacioTexto: 'Simpan permintaan atau impor perintah curl agar mudah dijangkau.',
        abrir: 'Buka',
        borrar: 'Hapus',
        borrada: 'Permintaan dihapus',
      },
      historial: {
        vacioTitulo: 'Tanpa riwayat',
        vacioTexto:
          '100 permintaan terakhir tersimpan di sini, tanpa kredensial: header sensitif tampil sebagai ***.',
        abrir: 'Buka',
        limpiar: 'Hapus riwayat',
        sinRespuesta: 'Tanpa respons',
      },
      entornos: {
        vacioTitulo: 'Tanpa lingkungan',
        vacioTexto:
          'Lingkungan mendefinisikan variabel seperti {{base}} atau {{token}}. Yang ditandai rahasia disimpan terenkripsi.',
        nuevo: 'Lingkungan baru',
        nombre: 'Nama lingkungan',
        variable: 'Variabel',
        valor: 'Nilai',
        secreta: 'Rahasia',
        agregar: 'Tambah variabel',
        quitar: 'Hapus variabel',
        guardar: 'Simpan lingkungan',
        guardado: 'Lingkungan disimpan',
        borrar: 'Hapus lingkungan',
        borrado: 'Lingkungan dihapus',
        usar: 'Gunakan lingkungan ini',
        activo: 'Aktif',
        sinNombre: 'Ketik nama untuk lingkungan.',
      },
    },
    imagenes: {
      nombreCaptura: 'tangkapan-layar',
      accionRedimensionar: 'Ubah ukuran',
      accionVectorizar: 'Vektorkan ke SVG',
      accionMejorar: 'Tingkatkan dengan AI',
      redimModo: 'Cara mengubah ukuran',
      porPixeles: 'Menurut piksel',
      porPorcentaje: 'Menurut persentase',
      porDpi: 'Menurut DPI',
      anchoPx: 'Lebar (px)',
      altoPx: 'Tinggi (px)',
      mantener: 'Pertahankan proporsi',
      porcentajeEtiqueta: 'Persentase',
      dpiOrigen: 'DPI asal',
      dpiDestino: 'DPI tujuan',
      sufijoEtiqueta: 'Akhiran salinan',
      copiaAviso: (s) =>
        `Salinan disimpan di samping berkas asli dengan akhiran “${s}”. Berkas asli tidak pernah diubah atau ditimpa; jika nama sudah ada, ditambahkan (1).`,
      tamanoResultado: (a, b) => `Hasil: ${a}×${b} px`,
      redimensionar: 'Ubah ukuran',
      redimensionando: 'Mengubah ukuran…',
      elegirLote: 'Pilih beberapa gambar…',
      loteElegidas: (n) => `${n} gambar dipilih`,
      loteProgreso: (h, total) => `Gambar ${h} dari ${total}`,
      loteResumen: (ok, mal) =>
        mal === 0
          ? `Selesai: ${ok} salinan dibuat.`
          : `Selesai: ${ok} salinan dibuat dan ${mal} gagal.`,
      detener: 'Hentikan',
      copiaCreada: (archivo) => `Salinan dibuat: ${archivo}`,
      midiendo: 'Mengukur kecepatan komputer ini…',
      tiempoEstimado: (d) => `Perkiraan waktu: ${d}`,
      colores: 'Warna',
      detalle: 'Detail',
      detalleBajo: 'Rendah',
      detalleMedio: 'Sedang',
      detalleAlto: 'Tinggi',
      vectorizar: 'Vektorkan',
      vectorizando: 'Menelusuri…',
      vectorAviso:
        'Gambar diperkecil hingga sisi terpanjangnya 1200 px sebelum ditelusuri. Cocok untuk logo, gambar, dan tangkapan layar dengan sedikit warna; foto hasilnya kurang akurat dan berkasnya bisa besar.',
      trazados: (n) => `${n} jalur`,
      guardarSvg: 'Simpan SVG',
      errorVectorizar: 'Gambar ini tidak dapat divektorkan (mungkin terlalu banyak detail).',
      sufijoVectorizada: '-vector',
      mejoraFactor: 'Faktor',
      mejoraTipo: 'Jenis gambar',
      tipoFoto: 'Foto',
      tipoDibujo: 'Gambar',
      mejoraConIa: (gpu) =>
        `AI akan berjalan di kartu grafis Anda (${gpu}). Tidak ada yang keluar dari komputer ini.`,
      avisoNoInstalada:
        'Program peningkatan AI belum terpasang. Sementara itu digunakan metode klasik (Lanczos): memperbesar gambar, tetapi BUKAN AI dan tidak menciptakan detail baru.',
      avisoSinGpu:
        'Kartu grafis yang kompatibel dengan Vulkan tidak ditemukan. Digunakan metode klasik (Lanczos): memperbesar gambar, tetapi BUKAN AI dan tidak menciptakan detail baru.',
      avisoAlterada:
        'Program peningkatan berubah setelah dipasang dan tidak digunakan. Digunakan metode klasik (Lanczos): memperbesar gambar, tetapi BUKAN AI.',
      mejoraDescarga:
        'Unduhan opsional program resmi (rilis GitHub proyek), diverifikasi dengan sidik jari SHA-256. Ukurannya hanya beberapa MB dan gambar Anda tidak keluar dari komputer.',
      instalarMejora: 'Pasang program peningkatan',
      instalandoMejora: 'Memasang…',
      mejoraHonesta:
        'AI menambahkan detail yang masuk akal; ia tidak memulihkan apa yang tidak ada pada gambar. Pada teks kecil atau wajah, ia bisa mengarang ciri: periksa hasilnya.',
      mejorar: 'Tingkatkan',
      mejorando: 'Meningkatkan…',
      cancelarMejora: 'Batal',
      mejoraCancelada: 'Peningkatan dibatalkan.',
      resultadoIa: (s) => `Ditingkatkan dengan AI dalam ${s} dtk.`,
      resultadoClasico: 'Diperbesar dengan metode klasik (Lanczos). Ini bukan AI.',
      sufijoMejorada: '-enhanced',
    },
    nit: {
      explicacionResumen: 'Cara menghitung digit pemeriksa',
      explicacion:
        'DIAN mengalikan setiap angka NIT, dari kanan ke kiri, dengan 3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67, dan 71, menjumlahkan hasilnya, lalu membaginya dengan 11. Jika sisanya 0 atau 1, itulah digitnya; jika tidak, digitnya adalah 11 dikurangi sisa. Perhitungan dilakukan di sini: RUT tidak diperiksa.',
      etiqueta: 'NIT (tanpa digit pemeriksa)',
      marcador: 'Mis.: 800.197.268',
      formatos:
        'Boleh ditulis dengan titik, koma, atau spasi. Jika Anda menambahkan tanda hubung dan satu angka (800197268-4), angka itu akan diperiksa.',
      dv: 'Digit pemeriksa',
      completo: 'NIT lengkap',
      copiar: 'Salin NIT',
      copiarSinPuntos: (nit) => `Salin ${nit}`,
      dvCorrecto: (dv) => `Digit yang Anda tulis (${dv}) benar.`,
      dvIncorrecto: (escrito, correcto) =>
        `Digit yang Anda tulis (${escrito}) tidak cocok: yang benar adalah ${correcto}.`,
      errores: {
        caracteres:
          'Tulis angka saja (titik, koma, spasi, dan tanda hubung sebelum digit pemeriksa diperbolehkan).',
        largo: 'NIT paling banyak 15 angka.',
        dv: 'Setelah tanda hubung hanya ada satu angka.',
      },
      calculoTitulo: 'Lihat perhitungan',
      calculo: (productos, suma, residuo, dv) =>
        `${productos} = ${suma}. ${suma} dibagi 11 bersisa ${residuo}, jadi digitnya ${dv}.`,
      cedulaTitulo: 'Cédula (kartu identitas) tidak punya digit pemeriksa.',
      cedula:
        'Digit pemeriksa hanya ada untuk NIT. Meskipun perorangan memakai nomor cédula sebagai NIT, digit itu milik NIT (tercantum di RUT), bukan milik cédula.',
      privacidad: 'Tidak ada yang Anda tulis keluar dari komputer atau disimpan.',
    },
    listaComas: {
      explicacionResumen: 'Kegunaannya',
      explicacion:
        'Tempelkan kolom Excel (satu per baris) dan Anda mendapat nilai yang dipisahkan koma, siap untuk kueri SQL (WHERE id IN (…)) atau sel. Jika Anda menempelkan teks yang dipisahkan koma, titik koma, atau tab, teks itu menjadi daftar, satu per baris. Arah dikenali otomatis dan semuanya dikonversi di sini, tanpa koneksi.',
      ejemplo:
        'Contoh: kolom berisi 101, 102, dan 103 menjadi “101,102,103”; dengan “Bungkus dalam IN ( … )” menjadi “IN (101,102,103)”, siap ditempel di WHERE.',
      probarEjemplo: 'Coba dengan contoh',
      entrada: 'Teks masukan',
      marcador: 'Tempelkan kolom Excel atau teks yang dipisahkan koma di sini',
      salida: 'Hasil',
      formas: {
        lineas: 'satu per baris',
        tabulador: 'dipisahkan tab',
        puntoComa: 'dipisahkan titik koma',
        punto: 'dipisahkan titik',
        coma: 'dipisahkan koma',
        uno: 'satu elemen',
        vacio: 'kosong',
      },
      direcciones: {
        aComas: 'daftar → dipisahkan koma',
        aLista: 'terpisah → daftar (satu per baris)',
      },
      estado: (forma, direccion) => `Masukan: ${forma}. Konversi: ${direccion}.`,
      forzada: '(dipilih manual)',
      invertir: 'Balik arah',
      automatica: 'Arah otomatis',
      intercambiar: 'Tukar',
      opciones: {
        separador: 'Pemisah',
        comillas: 'Tanda kutip',
        escapar: "Gandakan tanda kutip di dalam (O'Brien → 'O''Brien')",
        quitarDuplicados: 'Hapus duplikat',
        quitarVacios: 'Hapus yang kosong',
        recortar: 'Pangkas spasi',
        ordenar: 'Urutkan',
        envolverIn: 'Bungkus dalam IN ( … ) untuk SQL',
      },
      separadores: {
        coma: 'Koma (,)',
        comaEspacio: 'Koma dan spasi (, )',
        puntoComa: 'Titik koma (;)',
        punto: 'Titik (.)',
        tabulador: 'Tab',
        saltoLinea: 'Baris baru',
      },
      comillasOpciones: {
        auto: 'Otomatis',
        ninguna: 'Tanpa',
        simples: "Tunggal ('SQL')",
        dobles: 'Ganda (")',
      },
      numeros:
        'Semua elemen adalah angka: dengan “Otomatis” dan mode SQL, ditulis tanpa tanda kutip. Pilih “Tunggal” jika kolomnya teks.',
      elementos: (n) => `${n} elemen`,
      duplicados: (n) => `Duplikat dihapus: ${n}`,
      vacios: (n) => `Kosong dihapus: ${n}`,
      copiar: 'Salin hasil',
      sinResultado: 'Ketik atau tempelkan teks di atas.',
      privacidad: 'Semuanya dikonversi di komputer ini: tidak ada yang keluar atau disimpan.',
    },
    aparienciaTerm: {
      titulo: 'Efek akrilik dan opasitas',
      ayuda:
        'Diubah pada nilai bawaan semua profil Windows Terminal (useAcrylic dan opacity). Anda melihat perubahannya sebelum ditulis, salinan bertanggal disimpan, dan hanya dua kunci itu yang diubah.',
      sinTerminal:
        'Pengaturan Windows Terminal tidak ditemukan: belum terpasang atau belum pernah dibuka. Pasang dari Microsoft Store, buka sekali, lalu kembali ke sini.',
      acrilico: 'Efek akrilik (latar tembus pandang dan buram)',
      opacidad: (n) => `Opasitas: ${n}%`,
      muestraNota:
        'Pratinjau perkiraan: terminal sebenarnya bergantung pada Windows dan latar desktop Anda.',
      actual: (acrilico, opacidad) => `Sekarang: akrilik ${acrilico}, opasitas ${opacidad}%`,
      si: 'ya',
      no: 'tidak',
      sinArchivo: 'Belum terpasang atau belum pernah dibuka.',
      noEditable: 'settings.json-nya tidak bisa disunting dengan aman: tidak diubah.',
      aplicar: (nombre) => `Terapkan di ${nombre}`,
    },
  },
  doctor: {
    revisandoLento: (s: number) =>
      `Sudah memeriksa selama ${s} dtk. Pemeriksaan firewall dan antivirus dapat memakan waktu hingga 15 detik.`,
    perfilesFirewall: {
      Private: 'pribadi',
      Public: 'publik',
      Domain: 'domain',
      Any: 'semua',
    },
    revisiones: {
      virtualizacion: 'Lingkungan terisolasi',
      discos: 'Kesehatan disk',
    },
    evidencias: {
      proceso_aislado: 'Paket: {paquete}',
      copia_aislada: 'Salinan terisolasi: {ruta}',
      disco_modelo: '{modelo} (disk {numero})',
      disco_estado: 'Windows melaporkan status {estado}.',
      disco_operacional: 'Status operasional: {estado}.',
      disco_errores: 'Galat yang belum dikoreksi: {lectura} baca dan {escritura} tulis.',
      disco_prediccion: 'Disk memprediksi akan gagal (SMART).',
      disco_desgaste: 'Keausan {desgaste}% (ambang: {umbral}%).',
      disco_temperatura: 'Suhu {temperatura} °C (batas: {limite} °C).',
      disco_corregidos: 'Galat baca yang dikoreksi meningkat (total {cantidad}).',
      disco_repuesto:
        'Cadangan tersedia NVMe turun menjadi {repuesto} % (alarm pabrikan di {umbralRepuesto} %).',
      disco_medio: 'Drive NVMe mencatat {medio} kesalahan media dan integritas data.',
      disco_nvme:
        'Drive NVMe mengaktifkan peringatan kritisnya sendiri (cadangan rendah, suhu, keandalan menurun, atau hanya-baca).',
      texto: '{texto}',
      puerto_dueno: 'Port {puerto}: {proceso} (PID {pid})',
      puerto_dueno_exe: 'Port {puerto}: {proceso} (PID {pid}) — {ejecutable}',
      rango_reservado: 'Rentang dicadangkan {desde}-{hasta} (termasuk {puerto})',
      ca_vencida: 'CA kedaluwarsa {dias} hari yang lalu',
      ca_por_vencer: 'CA kedaluwarsa dalam {dias} hari',
      certificado_vencido: 'Sertifikat untuk {dominio} kedaluwarsa {dias} hari yang lalu',
      certificado_por_vencer: 'Sertifikat untuk {dominio} kedaluwarsa dalam {dias} hari',
      firefox_perfiles: 'Profil Firefox tanpa kepercayaan:',
      firefox_perfil: '{perfil}',
      firefox_perfil_abierto: '{perfil} (terbuka)',
      firefox_perfil_fuera: '{perfil} (di luar folder Firefox)',
      hosts_ilegible: '{ruta}: tidak dapat dibaca ({motivo})',
      hosts_codificacion: '{ruta}: pengodean {codificacion}',
      hosts_bloques: '{ruta}: {bloques} blok WolfCore Dev',
      hosts_sin_cierre: '{ruta}: sebuah blok WolfCore Dev tidak memiliki penanda penutup',
      hosts_faltan: 'Tidak ada di hosts: {dominios}',
      hosts_solo_lectura: '{ruta}: atribut hanya-baca',
      path_repetidas: 'Berulang: {entradas}',
      path_delante: '{entrada} berada sebelum alat WolfCore Dev dan juga memiliki {programa}',
      antivirus_sin_leer:
        'Antivirus aktif; pengecualiannya tidak dapat dibaca (perlu administrator).',
      antivirus_sin_exclusion: 'Antivirus aktif dan folder data WolfCore Dev tidak dikecualikan.',
      enlazador_ausente: 'Alat C++ dari Visual Studio Build Tools tidak ditemukan.',
      vcredist_ausente: 'Microsoft Visual C++ 2015-2022 (x64) belum terpasang.',
      firewall_no_comprobado: 'Aturan firewall tidak dapat dibaca (mungkin perlu administrator).',
      firewall_reglas: 'WolfCore Dev: {propias} · Sisa dari uji WolfCore: {pruebas}',
      firewall_acotadas: 'Aturan yang dibatasi ke jaringan lokal:',
      firewall_ajenas: 'Aturan dari program lain:',
      firewall_quitadas: 'Aturan yang dihapus dan dapat dipulihkan:',
    },
    ver: 'Lihat',
    verPuertos: 'Lihat port',
    detalle: {
      encontrado: 'Yang ditemukan',
      significa: 'Artinya',
      arreglo: 'Cara memperbaikinya',
      sinDetalle: 'Pemeriksaan tidak menyimpan detail lain selain pemberitahuan di atas.',
      accesos: 'Pintasan',
    },
    guia: {
      puertoOcupado: {
        significa:
          'Program lain sudah mendengarkan pada port yang digunakan layanan WolfCore Dev ini, sehingga layanan tidak dapat memakai port tersebut.',
        arreglo:
          'Tutup program itu jika tidak diperlukan atau, jika diperlukan, pindahkan port WolfCore Dev ke port yang kosong dengan perbaikan pada pemberitahuan ini (program lain tidak disentuh).',
      },
      proyecto: {
        significa:
          'Proyek meminta versi yang belum terpasang, atau salah satu prosesnya berhenti karena galat, sehingga tidak terbuka di peramban.',
        arreglo:
          'Gunakan perbaikan: WolfCore Dev memasang versi dengan checksum resminya, menjalankan yang dibutuhkan proyek, memulai prosesnya, lalu memeriksa apakah terbuka. Jika masih ada yang gagal, tautan ke proyek membawa Anda ke kartunya.',
      },
      puertoHuerfano: {
        significa:
          'Sebuah proses WolfCore Dev (dari folder datanya sendiri) tetap terbuka setelah penutupan mendadak dan menahan port, sehingga layanan tidak dapat memakainya.',
        arreglo: 'Klik Perbaiki: WolfCore Dev menutup proses itu dan menyalakan lagi layanannya.',
      },
      puertoMismo: {
        significa:
          'Layanan sudah berjalan di luar WolfCore Dev (Anda atau alat lain yang memulainya): layanan berfungsi, tetapi tidak dikelola oleh WolfCore Dev. Ini bukan kerusakan.',
        arreglo:
          'Anda dapat menggunakannya apa adanya atau menutupnya agar dikelola oleh WolfCore Dev.',
      },
      puertoReservado: {
        significa:
          'Windows mencadangkan satu rentang port (Hyper-V, WSL atau Docker) dan port layanan ini berada di dalamnya: tidak ada program yang dapat memakainya selama pencadangan berlaku.',
        arreglo:
          'Pindahkan port WolfCore Dev ke luar rentang dengan perbaikan pada pemberitahuan ini; membebaskan rentang itu adalah keputusan Anda, dengan perintah yang ditampilkan.',
      },
      ca: {
        significa:
          'Otoritas sertifikat WolfCore Dev menandatangani sertifikat HTTPS situs lokal Anda: jika kedaluwarsa, browser berhenti memercayainya.',
        arreglo:
          'Gunakan perbaikan untuk membuat otoritas baru, memercayainya di Windows, dan menerbitkan ulang sertifikat (salinan disimpan terlebih dahulu).',
      },
      certificado: {
        significa:
          'Sertifikat HTTPS sebuah situs lokal akan kedaluwarsa atau sudah kedaluwarsa: browser akan menampilkan peringatan keamanan saat membukanya.',
        arreglo:
          'Gunakan perbaikan untuk menerbitkan ulang sertifikat situs dan memuat ulang Nginx.',
      },
      hosts: {
        significa:
          'WolfCore Dev mendaftarkan domain situs Anda di file hosts Windows agar browser dapat menemukannya: jika bloknya hilang, rusak, atau tidak dapat ditulis, domain tersebut tidak dapat dibuka.',
        arreglo:
          'Gunakan perbaikan, jika tersedia: perbaikan hanya menulis ulang blok WolfCore Dev, dengan salinan sebelumnya, dan tidak menyentuh baris milik pihak lain.',
      },
      firefox: {
        significa:
          'Firefox memakai penyimpanan sertifikatnya sendiri dan tidak memercayai otoritas WolfCore Dev, sehingga akan menampilkan peringatan di situs HTTPS.',
        arreglo:
          'Aktifkan kepercayaan pada profil Firefox dengan perbaikan pada pemberitahuan ini; tutup Firefox terlebih dahulu, karena profil yang sedang terbuka dilewati.',
      },
      pathDuplicados: {
        significa:
          'PATH pengguna mengulang entri WolfCore Dev: tidak ada yang rusak, tetapi menjadi berantakan.',
        arreglo:
          'Gunakan perbaikan: hanya menghapus entri WolfCore Dev yang berulang, dengan salinan nilai sebelumnya; entri milik program lain tidak disentuh.',
      },
      pathAjeno: {
        significa:
          'Folder lain berisi program yang sama berada sebelum folder WolfCore Dev di PATH, sehingga terminal memakai versi itu dan bukan versi WolfCore Dev.',
        arreglo:
          'WolfCore Dev tidak mengubah ini sendiri: jika Anda lebih memilih versinya, pindahkan atau hapus entri itu di variabel lingkungan Windows.',
      },
      disco: {
        significa:
          'Windows atau disk itu sendiri melaporkan tanda-tanda kegagalan atau keausan (status, kesalahan yang tidak terkoreksi, prediksi kegagalan, keausan, atau suhu). WolfCore Dev hanya memberi informasi: tidak pernah menyentuh disk.',
        arreglo:
          'Cadangkan data penting sesegera mungkin, terutama jika statusnya kritis, dan periksa setiap tanda di alat kesehatan disk. WolfCore Dev tidak memperbaiki disk.',
      },
      entornoVirtualizado: {
        significa:
          'WolfCore Dev berjalan di dalam salinan terisolasi (paket MSIX), misalnya diluncurkan dari terminal aplikasi lain: datanya disimpan di salinan itu, bukan di folder yang sebenarnya.',
        arreglo: 'Tutup aplikasi lalu buka dari menu Start Windows.',
      },
      copiaAislada: {
        significa:
          'Tersisa salinan terisolasi dari data WolfCore Dev, dari saat aplikasi berjalan di dalam paket MSIX: ini bukan folder yang sebenarnya dan mungkin berisi data lama.',
        arreglo:
          'Periksa folder yang ditunjukkan di atas dan hapus secara manual jika tidak diperlukan; WolfCore Dev tidak menghapusnya sendiri.',
      },
      vcredist: {
        significa:
          'Microsoft Visual C++ 2015-2022 (x64) tidak ada; PHP dan layanan lain memerlukannya untuk dapat dimulai.',
        arreglo:
          'Gunakan perbaikan untuk memasangnya dengan winget (penginstal Microsoft meminta izinnya sendiri) atau pasang secara manual dari halaman Microsoft.',
      },
      enlazador: {
        significa:
          'Rust sudah terpasang, tetapi alat C++ dari Visual Studio Build Tools (linker MSVC) tidak ada: cargo tidak akan dapat menautkan program yang dikompilasinya.',
        arreglo:
          'Pasang Build Tools beserta alat C++ dengan perintah yang ditampilkan; ukurannya beberapa GB dan memerlukan izin administrator, sehingga keputusan ada pada Anda.',
      },
      antivirus: {
        significa:
          'Antivirus memindai setiap file yang dibaca PHP dan layanan di folder data WolfCore Dev, sehingga layanan tersebut dapat dimulai lebih lambat.',
        arreglo:
          'Tambahkan folder data ke pengecualian antivirus dengan perintah yang ditampilkan; WolfCore Dev tidak melakukannya sendiri.',
      },
      fwReglas: {
        significa:
          'Windows membuat aturan yang mengizinkan program WolfCore Dev (nginx, PHP, atau database) menerima koneksi dari jaringan saat pemberitahuan firewall-nya diterima: program tersebut terbuka bagi komputer lain.',
        arreglo:
          'Gunakan perbaikan untuk menghapus aturan yang Anda tandai, satu per satu; salinan terlindungi disimpan agar aturan dapat dibuat ulang, dan aturan milik program lain tidak pernah disentuh. Memerlukan izin administrator.',
      },
      fwNoComprobado: {
        significa:
          'Aturan firewall Windows tidak dapat dibaca, sehingga tidak diketahui apakah ada program WolfCore Dev yang terbuka ke jaringan.',
        arreglo:
          'Periksa kembali; jika tetap sama, mungkin diperlukan izin administrator untuk membacanya. Sementara itu, Anda dapat melihatnya di Windows Defender Firewall dengan Keamanan Tingkat Lanjut.',
      },
      fwAjenas: {
        significa:
          'Ada aturan masuk dari program lain (FlyEnv, Laragon, XAMPP, atau lainnya) untuk nginx, PHP, atau database: aturan ini bukan milik WolfCore Dev.',
        arreglo:
          'Aturan hanya ditampilkan: WolfCore Dev tidak pernah menghapusnya. Jika tidak diperlukan, hapus sendiri dari Windows Defender Firewall dengan Keamanan Tingkat Lanjut.',
      },
      fwAcotadas: {
        significa:
          'Aturan WolfCore Dev ini dibatasi pada jaringan lokal (profil privat, subnet lokal, dan port tertentu), seperti yang direkomendasikan aplikasi untuk membagikan sebuah situs.',
        arreglo:
          'Tidak perlu melakukan apa pun: aturan hanya ditampilkan. Untuk berhenti berbagi, gunakan alat berbagi.',
      },
      fwQuitadas: {
        significa:
          'WolfCore Dev sebelumnya menghapus aturan firewall dan menyimpan salinan terlindungi: jika sebuah program berhenti menerima koneksi dari jaringan, itu mungkin penyebabnya.',
        arreglo:
          'Gunakan perbaikan untuk membuat ulang hanya aturan yang Anda tandai, dengan data yang sama seperti yang ditampilkan; jika semuanya berfungsi, tidak perlu melakukan apa pun.',
      },
      servicio: {
        significa: 'Layanan berhenti karena kesalahan dan tidak melayani proyek Anda.',
        arreglo:
          'Gunakan perbaikan untuk memulainya kembali; jika gagal lagi, bagian akhir lognya (di atas dan di layar log) menjelaskan penyebabnya, misalnya port yang terpakai.',
      },
    },
    dialogo: {
      reglas: 'Aturan terdampak: hapus centang pada yang tidak ingin Anda sentuh.',
      sinSeleccion: 'Centang setidaknya satu aturan untuk melanjutkan.',
      reglasNota:
        'Tidak ada yang berubah tanpa konfirmasi Anda dan izin administrator. Jika sebuah aturan berubah setelah ditampilkan, aturan itu dilewati.',
    },
    reparaciones: {
      firewall:
        'Hapus aturan firewall masuk tersebut, satu per satu dan menurut nama persisnya. Salinan disimpan lebih dulu di kunci registri terlindungi HKLM\\SOFTWARE\\WolfCoreDev\\Cortafuegos agar dapat dibuat ulang. Aturan program lain tidak pernah disentuh.',
      firewall_restaurar:
        'Buat ulang aturan yang Anda centang, dengan program, profil, protokol, port, dan alamat yang sama seperti yang ditampilkan, dari salinan terlindungi (bukan dari berkas di etc/). Program-program itu akan dapat menerima koneksi jaringan lagi.',
    },
  },
  versiones: {
    soloUltima: 'Composer selalu dipasang pada versi terbarunya.',
    parchePhp: {
      noBorrada: (version: string) =>
        `Salinan ${version} tidak dapat dihapus (mungkin ada berkas yang sedang dipakai): masih memakai ruang di folder patch.`,
      titulo: (rama: string, nueva: string) => `Perbarui PHP ${rama} ke ${nueva}`,
      tituloVolver: (rama: string) => `PHP ${rama}: kembali ke versi sebelumnya`,
      cargando: 'Memeriksa patch…',
      fallaPlan: 'Patch PHP tidak dapat diperiksa',
      versiones: (actual: string, nueva: string) => `Versi saat ini ${actual}; tersedia ${nueva}.`,
      preparaTexto:
        'Patch diunduh dengan sidik jari terverifikasi dan disimpan di sampingnya. Belum ada yang berubah.',
      preparar: 'Siapkan',
      prepararFallo: 'Patch tidak dapat disiapkan',
      preparado: (actual: string) =>
        `Patch disiapkan di samping. Situs Anda tetap memakai PHP ${actual} sampai Anda mengonfirmasi perpindahan.`,
      copiaHecha: 'Salinan php.ini dan ekstensi Anda dibuat sebelum menyiapkan pembaruan.',
      extensionesCopiadas: (lista: string) =>
        `Ekstensi pihak ketiga dipindahkan ke patch: ${lista}.`,
      avisosTitulo: 'Ekstensi yang mungkin tidak termuat',
      avisoApi: (archivo: string, api: string, apiPhp: string) =>
        `${archivo} dikompilasi untuk ${api} dan PHP ini adalah ${apiPhp}: mungkin tidak termuat. Tidak ada yang diaktifkan atau dinonaktifkan sendiri.`,
      sitiosAfectados: (rama: string, n: number) =>
        `Situs ini memakai PHP ${rama} dan akan dimulai ulang: ${n}`,
      sitiosMas: (n: number) => `dan ${n} lainnya`,
      sinSitios: (rama: string) => `Tidak ada situs yang memakai PHP ${rama}.`,
      enUso: 'PHP sedang dipakai: akan dihentikan lalu dijalankan lagi.',
      noEnUso: 'PHP mati: tidak ada yang perlu dimulai ulang.',
      comprobacion:
        'Sebelum berpindah, diperiksa bahwa tidak ada php.exe atau php-cgi.exe versi ini yang masih berjalan, termasuk dari proyek; jika masih ada, tidak ada yang diubah.',
      unaAnterior: (version: string) =>
        `Hanya satu versi sebelumnya yang disimpan: saat berpindah, salinan ${version} dihapus.`,
      cambiar: (nueva: string) => `Pindah ke ${nueva}`,
      confirmarCambio: 'Konfirmasi perpindahan',
      deshacer:
        'Jika ada yang gagal di tengah jalan, semuanya dibatalkan dan versi saat ini tetap berfungsi.',
      cambiado: (rama: string, nueva: string) => `PHP ${rama} sekarang ${nueva}.`,
      volver: (anterior: string) => `Kembali ke versi sebelumnya (${anterior})`,
      confirmarVolver: 'Konfirmasi kembali',
      cambioFallo: 'PHP tidak dapat diganti',
      seccionTitulo: 'Kembali ke versi PHP sebelumnya',
      seccionFila: (rama: string, actual: string) => `PHP ${rama} (saat ini ${actual})`,
    },
    avisoMaven:
      'WolfCore Dev menjalankan Maven langsung dengan JDK dan, demi keamanan, tidak membaca .mvn/jvm.config atau variabel MAVEN_OPTS. Jika proyek Anda membutuhkannya, jalankan Maven dari terminal.',
    avisoRuby:
      'Ruby dipasang tanpa Devkit (MSYS2) dan tanpa menyentuh PATH atau registri Windows Anda: tidak ada pemasang. Gem dengan ekstensi native yang tidak memiliki biner terkompilasi memerlukan Devkit. Ini langkah manual: buka terminal dari proyek dan jalankan "ridk install" (memasang MSYS2 di komputer Anda dan mengunduh dari Internet).',
    avisoJdk:
      'Maven dan Gradle berjalan dengan JDK WolfCore Dev, dan belum ada yang terpasang. Pasang Java (Temurin) dari daftar layanan.',
    avisoMeilisearch:
      'Setiap versi minor Meilisearch memiliki datanya sendiri. Jika Anda beralih ke versi minor lain (misalnya, dari 1.58 ke 1.59), indeks dan MEILISEARCH_KEY-nya akan baru: Anda perlu mengindeks ulang dan memperbarui .env proyek Anda.',
    servicios: {
      ngrok: 'ngrok',
      meilisearch: 'Meilisearch',
      ruby: 'Ruby',
      maven: 'Maven',
      gradle: 'Gradle',
    },
    anteriores: (n) => `Patch sebelumnya (${n})`,
  },
  memoria: {
    subtitulos: {
      liviano: 'Hanya WolfCore Dev dan layanannya',
      moderado: 'Termasuk program terbuka yang tidak kritis',
      profundo: 'Ditambah cache berkas Windows',
    },
    etiqueta: 'Bebaskan memori',
    tituloEtiqueta: 'Bebaskan memori RAM',
    liberando: 'Membebaskan…',
    niveles: {
      liviano: 'Ringan',
      moderado: 'Sedang',
      profundo: 'Dalam',
    },
    queHace: {
      liviano:
        'Memperkecil memori kerja WolfCore Dev dan layanannya; Windows memuatnya kembali saat diperlukan.',
      moderado:
        'Yang di atas, ditambah memori kerja program terbuka yang tidak kritis; Windows memuatnya kembali saat diperlukan. Tidak ada yang ditutup.',
      profundo: 'Yang di atas, ditambah mengosongkan cache berkas dan daftar siaga Windows.',
    },
    requiereAdmin: 'Meminta izin administrator',
    calculando: 'Menghitung…',
    noDisponible: 'Tidak tersedia',
    sugerencia:
      'Arahkan kursor ke sebuah tingkat atau fokuskan untuk melihat apa yang dilakukannya dan berapa banyak yang akan dibebaskan.',
    liberaria: (cantidad: string) => `Akan membebaskan ≈ ${cantidad}`,
    liberariaHasta: (cantidad: string) => `Akan membebaskan hingga ≈ ${cantidad}`,
    procesosCifra: (cantidad: string) => `≈ ${cantidad} dari proses`,
    procesosCifraHasta: (cantidad: string) => `Hingga ≈ ${cantidad} dari proses`,
    listaEsperaCifra: (cantidad: string) => `Daftar siaga (${cantidad}) menjadi memori bebas`,
    avisoPantallaTitulo: 'Layar penuh terdeteksi',
    avisoPantalla:
      'Ada game atau aplikasi yang berjalan dalam layar penuh: membebaskan memori dapat menyebabkan tersendat.',
    notaEstimacion:
      'Ini adalah perkiraan berdasarkan memori saat ini: angka sebenarnya bisa berbeda. Tidak ada program yang ditutup dan tidak ada yang hilang.',
    notaProfundo:
      'Program mungkin butuh sedikit lebih lama saat digunakan berikutnya, sementara memuat ulang yang dibutuhkan.',
    profundoTitulo: 'Bebaskan memori dalam mode Dalam',
    profundoTexto:
      'Memori proses, daftar siaga, dan cache berkas Windows akan dikosongkan. Tidak ada program yang ditutup dan tidak ada yang hilang.',
    confirmarUac:
      'Windows akan menampilkan jendela izin administrator (UAC) yang harus Anda setujui untuk melanjutkan. Jika Anda membatalkannya, hanya proses yang dikosongkan.',
    continuar: 'Lanjutkan',
    cancelar: 'Batal',
    aumentoTitulo: 'Kenaikan yang terukur sekarang',
    nivelAplicado: (nivel: string) => `Tingkat yang diterapkan: ${nivel}.`,
    antes: 'Memori tersedia sebelum',
    despues: 'Memori tersedia sesudah',
    aumentoDisponible: 'Kenaikan memori tersedia',
    aumentoLibre: 'Kenaikan memori bebas',
    procesos: (vaciados: number, omitidos: number) =>
      `Proses dikosongkan: ${vaciados}. Dilewati: ${omitidos}.`,
    purga: {
      hecha: 'Daftar siaga dan cache berkas telah dikosongkan.',
      cancelada: 'Izin administrator dibatalkan: hanya proses yang dikosongkan.',
      tiempo: 'Izin administrator tidak dijawab tepat waktu: hanya proses yang dikosongkan.',
      sinCache:
        'Daftar siaga telah dikosongkan, tetapi Windows tidak dapat mengosongkan cache berkas.',
      error: 'Daftar siaga tidak dapat dikosongkan: hanya proses yang dikosongkan.',
    },
    notaResultado:
      '“Tersedia” adalah memori bebas ditambah daftar siaga Windows. Ini yang terukur sekarang: Windows segera memakai ulang memori itu, sehingga bisa turun lagi begitu program lain memintanya.',
    cerrar: 'Tutup',
  },
  guias: {
    tunelesManuales: {
      carpetaAviso:
        'Siapa pun yang punya tautan akan melihat semua isi folder. Jangan bagikan apa pun yang berisi kata sandi, kunci, atau berkas .env. Untuk yang aman dan berbatas waktu gunakan Alat › Bagikan.',
      ftpTitulo: 'Mengekspos server FTP (TCP)',
      ftpTcp:
        'FTP bukan web: memakai TCP. Terowongan gratis cloudflared (trycloudflare.com) hanya meneruskan HTTP, jadi TIDAK cocok untuk FTP. Dengan ngrok Anda perlu akun dengan TCP aktif (mungkin meminta kartu verifikasi). Dengan cloudflared diperlukan terowongan di domain Anda sendiri dan, di ujung lain, cloudflared access tcp.',
      ftpClaro:
        'FTP tidak terenkripsi: nama pengguna dan kata sandi melintas apa adanya lewat Internet. Gunakan akun uji yang dihapus setelahnya, jangan pernah akun server asli Anda.',
      ftpPasivo:
        'Selain itu FTP membuka port data terpisah (mode pasif): satu port lewat terowongan hampir tidak pernah cukup. Jika bisa, gunakan SFTP atau bagikan folder lewat web.',
      ftpEjemplo: 'Contoh dengan ngrok (port 2121 FTP uji Anda):',
      titulo: 'Terowongan manual: perintah per alat',
      intro:
        'Pilih alatnya lalu salin perintah untuk kasus Anda. Setiap perintah memublikasikan sesuatu dari komputer Anda ke Internet: gunakan selama diperlukan saja dan tutup setelah selesai. WolfCore Dev tidak menjalankan satu pun.',
      datos: 'Nilai perintah',
      puerto: 'Port lokal',
      sitio: 'Situs (.test)',
      carpeta: 'Folder',
      herramienta: 'Alat terowongan',
      herramientas: {
        cloudflared:
          'cloudflared (Cloudflare): terowongan cepat gratis tanpa akun; alamatnya berubah setiap kali.',
        ngrok:
          'ngrok 3: perlu akun gratis dan tokennya; dilengkapi pemeriksa permintaan dan server file.',
        expose: 'Expose (Beyond Code): dibuat untuk situs .test PHP dan Laravel; perlu akun.',
        tailscale:
          'Tailscale: «serve» hanya berbagi dengan perangkat di jaringan pribadi Anda; «funnel» memublikasikan ke Internet.',
      },
      casos: {
        puerto: {
          titulo: 'Membagikan port lokal',
          texto:
            'Aplikasi yang sudah mendengarkan di 127.0.0.1 (Vite, Laravel dengan artisan serve, Node…).',
        },
        sitio: {
          titulo: 'Membagikan situs .test',
          texto:
            'Situs Apache atau Nginx dengan domain .test: server perlu menerima header Host dengan nama itu.',
        },
        carpeta: {
          titulo: 'Membagikan folder atau file',
          texto:
            'Agar orang bisa mengunduh file. Untuk yang hanya-baca dan berbatas waktu, gunakan Alat › Bagikan.',
        },
        clave: {
          titulo: 'Dengan kata sandi',
          texto: 'Siapa pun yang membuka tautan harus mengidentifikasi diri dulu.',
        },
        prueba: {
          titulo: 'Membuka port uji cepat',
          texto: 'Server minimal untuk memeriksa terowongan berjalan, beserta terowongannya.',
        },
        estado: {
          titulo: 'Melihat status atau pemeriksa',
          texto: 'Terowongan mana yang terbuka dan permintaan apa yang masuk.',
        },
        cerrar: {
          titulo: 'Menutup',
          texto: 'Setelah selesai, tutup terowongan agar tidak bisa diakses lagi.',
        },
      },
      notas: {
        cfUrl: 'Menampilkan alamat *.trycloudflare.com yang berubah setiap kali dijalankan.',
        cfHost:
          '--http-host-header menulis ulang header Host agar Apache atau Nginx menyajikan situs itu.',
        servidorLocal:
          '1. Sajikan folder di port lokal (hanya 127.0.0.1; perlu Node.js). 2. Buka terowongan ke port itu:',
        cfCorreo:
          'cloudflared tidak punya kata sandi dasar: --allowed-mail meminta pengunjung kode yang dikirim ke email itu.',
        claveServidor: 'Atau pasang kata sandi di server lokalnya: peramban akan memintanya.',
        servidorPrueba: 'Server minimal dengan Python (menyajikan folder saat ini di port itu):',
        cfHola: 'Atau server uji bawaan cloudflared:',
        cfMetricas: 'Metrik di http://127.0.0.1:20241/metrics selama terowongan terbuka.',
        cfNombre: 'Untuk terowongan bernama (yang ada di akun Cloudflare Anda):',
        ctrlC: 'Tekan di konsol tempat ia berjalan:',
        ngrokToken: 'Sekali saja: simpan token ngrok Anda (terlihat di dashboard.ngrok.com).',
        ngrokArchivoPolitica: 'Simpan ini dalam file .yml (kebijakan lalu lintas ngrok):',
        ngrokPolitica:
          'Lalu buka terowongan dengan kebijakan itu (ngrok 3 menandai --host-header dan --basic-auth sebagai usang):',
        ngrokArchivos:
          'ngrok punya server file: jalur absolut dengan dua garis miring setelah «file:».',
        ngrokInspector:
          'Membuka pemeriksa web ngrok: setiap permintaan beserta responsnya, dan «Replay» untuk mengulanginya.',
        exposeInstalar: 'Sekali saja: masuk dengan akun Expose Anda.',
        exposeSitio: 'Expose membagikan situs .test berdasarkan namanya.',
        exposeClave: 'Kata sandi dasar Expose (pengguna:kata sandi):',
        exposePanel:
          'Membuka dasbor Expose dengan permintaan (memakai port 4040, sama dengan ngrok).',
        tsFunnel:
          'Publik di https://<perangkat>.<jaringan>.ts.net (Funnel hanya memakai port 443, 8443, dan 10000).',
        tsServe: 'Hanya untuk perangkat di jaringan Tailscale Anda:',
        tsHost:
          'Tailscale tidak menulis ulang header Host: tambahkan nama *.ts.net sebagai alias situs di Apache atau Nginx, atau gunakan port tersendiri untuk situs itu.',
        tsArchivos:
          'Di konsol administrator dan dengan jalur absolut; folder menampilkan daftarnya.',
        tsSinClave:
          'Funnel bersifat publik dan tanpa kata sandi: bagikan hanya di jaringan Anda dengan serve…',
        tsEstado: 'Yang sedang dipublikasikan:',
        tsCerrar:
          'Dengan --bg tetap aktif setelah restart: matikan dengan reset (atau ulangi perintahnya dengan off).',
      },
      probar: (url) => `Coba ${url} di klien HTTP`,
      nota: 'Perintah diperiksa dengan dokumentasi resmi cloudflared, ngrok, Expose, dan Tailscale pada Desember 2026. Jika ada yang tidak berjalan, periksa dokumentasinya: bisa berubah.',
      avisoPuerto:
        'Port harus bilangan bulat 1 sampai 65535: perintah memakai 8080 sampai Anda memperbaikinya.',
      avisoSitio:
        'Situs hanya boleh berisi huruf, angka, titik, dan tanda hubung (misalnya miapp.test): perintah memakai miapp.test sampai Anda memperbaikinya.',
      avisoCarpeta:
        'Folder harus berupa jalur seperti C:\\ruta\\carpeta, tanpa tanda kutip atau karakter $ ` % ! & | ; < > ^: perintah memakai jalur contoh sampai Anda memperbaikinya.',
    },
    plantillasTuneles: {
      plantillas: {
        tcpAviso:
          'Peringatan: selama terowongan terbuka, port itu dapat diakses dari internet. Tutup segera setelah selesai.',
        httpTitulo: 'Halaman web (HTTP)',
        http: 'Ini yang dilakukan WolfCore Dev untuk Anda: buka situs Anda dan gunakan “Bagikan”. Penyedia mana pun bisa; Cloudflare cepat adalah yang paling sederhana.',
        tcpTitulo: 'Port apa pun (TCP)',
        tcp: 'Untuk layanan Anda sendiri yang bukan web. Hanya penyedia dengan terowongan TCP yang menawarkannya (ngrok dengan akun terverifikasi, sesuai paket; Tailscale di jaringan pribadi Anda). Ganti 8080 dengan port Anda.',
        ftpTitulo: 'FTP uji coba',
        ftp: 'FTP memakai saluran kedua untuk data: lewat terowongan TCP hanya berfungsi dalam mode pasif dengan port data tetap, dan kata sandi dikirim tanpa enkripsi. Untuk uji coba, gunakan situs kosong; jika bisa, pilih SFTP (SSH).',
        bdTitulo: 'Basis data',
        bd: 'Berguna untuk menunjukkan data kepada orang tepercaya sebentar. Basis data yang terbuka ke internet segera menerima percobaan akses: gunakan kata sandi kuat, pengguna hanya-baca, dan tutup terowongan setelah selesai. Lebih baik lagi, jaringan pribadi.',
        sshTitulo: 'SSH',
        ssh: 'Memungkinkan masuk ke komputer ini dari luar. Gunakan hanya dengan kunci atau kata sandi kuat dan tutup terowongan setelah selesai. Di Cloudflare, pihak yang terhubung membutuhkan cloudflared; di ngrok, TCP memerlukan akun terverifikasi.',
      },
      proveedores: {
        cloudflareRapido:
          'Cloudflare cepat: hanya HTTP/HTTPS dan tanpa akun. Alamat berubah setiap kali dipakai dan tidak ada jaminan ketersediaan. Tidak cocok untuk TCP, FTP, basis data, atau SSH.',
        cloudflareNombre:
          'Cloudflare bernama: butuh akun dan domain di Cloudflare. Mempublikasikan HTTP; untuk SSH atau TCP, pihak yang terhubung harus memakai cloudflared (atau WARP) dengan Cloudflare Access: bukan port publik yang bisa dibuka klien mana pun.',
        ngrok:
          'ngrok: HTTP berfungsi dengan akun gratis. Terowongan TCP (SSH, basis data, FTP) memerlukan akun terverifikasi dan batasnya bergantung pada paket. Alamat dan port bisa berubah.',
        expose:
          'Expose: HTTP berfungsi dengan akun Anda. Terowongan TCP bergantung pada paket: periksa dokumentasinya sebelum mengandalkannya.',
        tailscale:
          'Tailscale: Serve hanya berbagi dengan perangkat di jaringan pribadi Anda (cocok untuk SSH, basis data, dan FTP jika perangkat lain juga memakai Tailscale). Funnel mempublikasikan ke internet dan terutama untuk HTTPS.',
      },
      valores: {
        si: 'Ya',
        no: 'Tidak',
        cond: 'Bersyarat',
      },
      titulo: 'Membagikan sesuatu selain halaman web',
      ahora:
        'Saat ini WolfCore Dev membuka terowongan HTTP untuk situs Anda. Untuk TCP, FTP, basis data, dan SSH, panduan ini memberi perintah yang Anda jalankan sendiri di terminal: WolfCore Dev tidak menjalankannya dan tidak membuka port apa pun untuk Anda.',
      matrizTitulo: 'Apa yang diizinkan tiap penyedia?',
      colProveedor: 'Penyedia',
      colBd: 'Basis data',
      leyenda:
        'Bersyarat: tergantung paket atau akun Anda, atau apakah pihak yang terhubung juga memakai suatu program atau berada di jaringan pribadi Anda. Baca catatan tiap penyedia.',
      comandoNota: 'Jalankan sendiri di terminal; WolfCore Dev tidak menjalankannya.',
      seguridad:
        'Jangan membagikan basis data, SSH, atau FTP ke internet tanpa kata sandi yang kuat dan jangan dibiarkan terbuka: tutup setelah selesai. Jika bisa, gunakan jaringan pribadi seperti Tailscale.',
    },
    tuneles: { titulo: 'Panduan terowongan', copiar: 'Salin perintah' },
    http: {
      buscar: 'Cari menurut nomor, nama, atau teks',
      familia: 'Keluarga',
      todas: 'Semua',
      verMetodos: 'Metode',
      verCodigos: 'Kode status',
      resultados: (n) => `${n} hasil`,
      vacio: 'Tidak ada yang cocok dengan pencarian.',
      seguro: 'Aman',
      noSeguro: 'Tidak aman',
      idempotente: 'Idempoten',
      noIdempotente: 'Tidak idempoten',
      noEstandar: 'Non-standar',
      broma: 'Kode lelucon (RFC 2324)',
      causas: 'Penyebab umum',
      solucion: 'Cara memperbaikinya',
      ejemplo: 'Contoh',
      copiarEjemplo: 'Salin contoh',
      probar: 'Coba',
      probarTitulo:
        'Coba contoh ini di klien HTTP (tidak ada yang dikirim sampai Anda menekan Kirim)',
      servidorActivo: (puerto) =>
        `Server contoh berjalan di 127.0.0.1:${puerto} selama Anda memakai panduan atau klien HTTP. Hanya dapat diakses dari komputer ini dan berhenti saat Anda keluar atau setelah 10 mnt tidak dipakai.`,
      sinTraduccion: 'Belum diterjemahkan ke bahasa ini: ditampilkan dalam bahasa Inggris.',
      familias: {
        '1xx': '1xx Informasi',
        '2xx': '2xx Berhasil',
        '3xx': '3xx Pengalihan',
        '4xx': '4xx Kesalahan klien',
        '5xx': '5xx Kesalahan server',
      },
    },
    git: {
      sim: {
        retos: {
          init: 'Buat repositori kosong.',
          primerCommit:
            'Buat commit pertama: buat berkas, siapkan dengan git add, lalu simpan dengan git commit -m.',
          rama: 'Buat cabang baru dan pindah ke sana.',
          commitEnRama: 'Buat commit di cabang baru (buat berkas lain, siapkan, lalu commit).',
          fusionar: 'Kembali ke main dan gabungkan cabang baru dengan git merge.',
          deshacer:
            'Batalkan commit terakhir di main sambil mempertahankan perubahannya (git reset --soft HEAD~1).',
        },
        intro:
          'Berlatih git tanpa risiko: simulator ini hanya hidup di memori dan tidak menyentuh repositori atau berkas apa pun di komputer Anda. Ketik perintah dan lihat diagram berubah.',
        prompt: 'Ketik perintah, misalnya: git init',
        ejecutar: 'Jalankan',
        reiniciar: 'Mulai dari awal',
        terminal: 'Terminal latihan',
        salidaVacia: 'Apa yang akan dicetak git muncul di sini. Coba git init.',
        ayudaTitulo: 'Perintah yang dipahami',
        ayudaTexto:
          'git init, add, commit, branch, switch, checkout, merge, log, status, dan reset; serta touch, echo teks > berkas, cat, ls, dan rm untuk menyiapkan berkas. Ketik help untuk melihat daftarnya.',
        diagrama: 'Diagram commit dan cabang',
        diagramaVacio:
          'Belum ada commit. Buat berkas, siapkan dengan git add, lalu buat commit pertama.',
        diagramaAyuda:
          'Setiap lingkaran adalah commit; label menunjukkan cabang dan posisi HEAD (titik tempat Anda bekerja).',
        retosTitulo: 'Tantangan terpandu',
        retoNumero: 'Tantangan {n} dari {total}',
        retoHecho: 'Tantangan selesai!',
        todosHechos:
          'Anda telah menyelesaikan semua tantangan! Terus bereksperimen sendiri atau mulai dari awal.',
        verPista: 'Lihat petunjuk',
        ocultarPista: 'Sembunyikan petunjuk',
        saltar: 'Lewati tantangan ini',
      },
      verSimulador: 'Simulator',
      buscar: 'Cari topik atau perintah',
      verGuia: 'Panduan',
      verLaboratorio: 'Lab',
      todos: 'Semua',
      grupos: {
        basico: 'Dasar-dasar',
        ramas: 'Cabang',
        deshacer: 'Membatalkan',
        remotos: 'Remote dan tag',
        github: 'GitHub',
      },
      resultados: (n) => `${n} topik`,
      vacio: 'Tidak ada yang cocok dengan pencarian.',
      ejemplo: 'Contoh',
      errores: 'Kesalahan umum',
      copiarEjemplo: 'Salin contoh',
      peligroso: 'Berbahaya',
      sinTraduccion: 'Belum diterjemahkan ke bahasa ini: ditampilkan dalam bahasa Inggris.',
      avisoGithub:
        'Bagian ini hanya penjelasan: WolfCore Dev tidak membuat akun, masuk ke GitHub, atau memakai token dari panduan ini. Nama dan nilai dalam contoh hanyalah rekaan.',
      irLaboratorio: 'Berlatih di lab',
      lab: {
        intro:
          'Repositori latihan dan “remote” lokal, dalam folder milik WolfCore Dev. Tidak memakai internet atau GitHub, dan tidak menyentuh proyek atau pengaturan git Anda.',
        sinGit: {
          titulo: 'Git belum terpasang',
          texto:
            'Lab memakai git dari sistem Anda. Pasang dengan tombolnya (winget, hanya untuk pengguna Anda) dan akan terdeteksi tanpa memulai ulang WolfCore Dev.',
        },
        cargando: 'Menyiapkan lab…',
        reiniciar: 'Reset lab',
        reiniciarAyuda: 'Hanya menghapus folder latihan dan mengembalikannya seperti baru.',
        reiniciado: 'Lab direset.',
        version: (v) => `git ${v}`,
        ordenes: 'Perintah',
        mensaje: 'Pesan commit',
        mensajePorDefecto: 'Perubahan latihan',
        rama: 'Cabang',
        etiqueta: 'Tag',
        archivo: 'Berkas',
        descripciones: {
          init: 'membuat repositori',
          status: 'menampilkan apa yang berubah',
          add: 'menyiapkan berkas itu untuk commit',
          addTodo: 'menyiapkan semua perubahan',
          commit: 'menyimpan yang sudah disiapkan beserta pesannya',
          log: 'menampilkan riwayat dalam bentuk pohon',
          diff: 'menampilkan perubahan yang belum disiapkan',
          diffStaged: 'menampilkan perubahan yang sudah disiapkan',
          branch: 'menampilkan daftar branch',
          branchN: 'membuat branch tanpa berpindah ke sana',
          switch: 'berpindah ke branch itu',
          switchC: 'membuat branch lalu berpindah ke sana',
          merge: 'menggabungkan branch itu ke branch saat ini',
          mergeAbort: 'membatalkan penggabungan yang sedang berjalan',
          stash: 'menyisihkan perubahan tanpa commit',
          stashList: 'menampilkan daftar yang disisihkan',
          stashPop: 'mengembalikan yang terakhir disisihkan',
          restore: 'membuang perubahan pada berkas itu',
          restoreStaged: 'mengeluarkan berkas dari yang disiapkan',
          resetSoft: 'membatalkan commit terakhir dan mempertahankan perubahan',
          revert: 'membuat commit yang membatalkan commit terakhir',
          remoteAdd: 'menghubungkan remote lokal “origin”',
          remoteV: 'menampilkan remote yang dikonfigurasi',
          fetch: 'mengunduh pembaruan tanpa menggabungkannya',
          pull: 'mengunduh dan menggabungkan pembaruan',
          push: 'mengunggah branch ke remote',
          pushTags: 'mengunggah tag ke remote',
          tag: 'menampilkan daftar tag',
          tagN: 'menandai commit saat ini dengan tag itu',
        },
        grupos: {
          basico: 'Dasar-dasar',
          ramas: 'Cabang',
          guardar: 'Simpan dan batalkan',
          remoto: 'Remote lokal',
        },
        archivos: {
          titulo: 'Berkas latihan',
          ayuda: 'Hanya berkas ini yang dapat diedit, dengan teks hingga 2000 karakter.',
          guardar: 'Simpan berkas',
          guardado: 'Berkas disimpan.',
          areaTexto: (n) => `Isi ${n}`,
        },
        salida: 'Keluaran',
        salidaVacia: 'Tekan sebuah perintah untuk melihat jawaban git di sini.',
        codigo: (n) => (n === 0 ? 'Selesai dengan baik' : `Selesai dengan kode ${n}`),
        truncada: 'Keluaran dipotong.',
        historial: 'Riwayat',
        historialVacio: 'Belum ada commit: jalankan git init, git add, dan git commit.',
        conflicto: {
          titulo: 'Latihan terpandu: sebuah konflik',
          intro:
            'Dua cabang mengubah baris yang sama. Anda akan melihat bagaimana konflik muncul dan cara menyelesaikannya.',
          paso: (n, total) => `Langkah ${n} dari ${total}`,
          ejecutar: 'Jalankan langkah ini',
          hecho: 'Selesai',
          reempezar: 'Mulai dari awal',
          esperado: 'Git melaporkan konflik: itu yang diharapkan pada langkah ini.',
          elegir: {
            mia: 'Pertahankan yang dari main (hijau)',
            otra: 'Pertahankan yang dari rama-a (merah)',
            ambas: 'Pertahankan keduanya',
          },
          final: 'Selesai: Anda menyelesaikan sebuah konflik. Lihat riwayatnya.',
          pasos: [
            {
              titulo: 'Siapkan lab',
              texto: 'Lab direset dan commit pertama dibuat dengan colores.txt (“color: azul”).',
            },
            {
              titulo: 'Ubah baris di rama-a',
              texto: 'Cabang rama-a dibuat, barisnya menjadi “color: rojo”, lalu di-commit.',
            },
            {
              titulo: 'Ubah baris yang sama di main',
              texto: 'Kembali ke main, barisnya menjadi “color: verde”, lalu di-commit.',
            },
            {
              titulo: 'Coba merge',
              texto:
                'rama-a di-merge ke main. Git tidak tahu baris mana yang harus dipertahankan dan meninggalkan konflik.',
            },
            {
              titulo: 'Pilih satu versi',
              texto:
                'Pilih versi baris mana yang dipertahankan. colores.txt sekarang memuat penanda konflik.',
            },
            {
              titulo: 'Konfirmasikan penyelesaian',
              texto: 'colores.txt di-stage (add) dan commit yang menutup merge dibuat.',
            },
          ],
          progreso: (n, total) => `${n} dari ${total} langkah selesai`,
          queHace: 'Yang dilakukan',
          porQueTitulo: 'Mengapa',
          porQue: [
            'Untuk berlatih perlu repositori dengan setidaknya satu commit: itulah titik awal bersama kedua cabang.',
            'Cabang adalah jalur kerja terpisah: perubahan di sini tidak menyentuh main sampai digabungkan.',
            'Sementara itu main juga maju dan mengubah baris YANG SAMA: begitulah bentrokan disiapkan.',
            'git merge mencoba menyatukan kedua riwayat. Karena keduanya mengubah baris yang sama, ia tidak bisa memutuskan sendiri dan berhenti.',
            'Menyelesaikan konflik berarti menyunting file dan menyisakan teks akhir: menghapus penanda <<<<<<<, =======, dan >>>>>>>.',
            'git add menandai konflik sebagai selesai dan commit menuntaskan penggabungan: riwayat menampilkan kedua cabang bersatu.',
          ],
          ordenes: 'Perintah di langkah ini',
          escribe: (archivo, texto) => `Menulis ke ${archivo}: «${texto}»`,
          reinicia: 'Mengatur ulang lab (hanya menghapus folder latihan)',
          eligeAntes: 'Pilih dulu versi barisnya.',
          resultado: 'Jawaban git',
          sinResultado:
            'Klik «Jalankan langkah ini» dan jawaban git akan tampil di sini, di samping langkahnya.',
          fallo: 'Sebuah perintah gagal tanpa terduga: baca keluarannya dan coba «Mulai lagi».',
          anterior: 'Sebelumnya',
          siguiente: 'Berikutnya',
        },
        modos: 'Mode lab',
        modoGuiado: 'Latihan terpandu',
        modoLibre: 'Latihan bebas',
      },
    },
    exportar: {
      boton: 'Ekspor',
      pdf: 'PDF',
      word: 'Word (.docx)',
      preparando: 'Menyiapkan dokumen…',
      hecho: 'Panduan telah diekspor',
      tituloHttp: 'Panduan kode status dan metode HTTP',
      tituloGit: 'Panduan Git dan GitHub',
    },
  },
  editorCodigo: {
    intro: (mb) =>
      `Editor ringan dengan penyorotan sintaks untuk berkas teks hingga ${mb} MB. Pilih berkas di dialog sistem; penyimpanan selalu meminta konfirmasi dan lebih dulu meninggalkan salinan di folder data WolfCore Dev.`,
    abrir: 'Buka berkas…',
    abriendo: 'Membuka…',
    guardar: 'Simpan',
    guardando: 'Menyimpan…',
    recargar: 'Muat ulang dari disk',
    vacio: 'Buka berkas untuk mulai mengedit.',
    sinCambios: 'Tanpa perubahan',
    conCambios: 'Perubahan belum disimpan',
    posicion: (linea, columna) => `Baris ${linea}, kolom ${columna}`,
    areaTexto: (nombre) => `Editor kode: ${nombre}`,
    salirTeclado: 'Untuk keluar dari editor dengan papan ketik, tekan Esc lalu Tab.',
    guardado: 'Berkas disimpan.',
    copiaPrevia: (ruta) => `Salinan cadangan: ${ruta}`,
    cancelar: 'Batal',
    enlaceDuro:
      'Berkas ini memiliki lebih dari satu nama di disk (hard link). Menyimpannya memutus tautan itu: nama lain tetap memuat isi lama.',
    saltosMixtos: {
      aviso: 'Berkas ini mencampur akhir baris. Menyimpan menormalkan semuanya menjadi LF.',
      aceptar: 'Saya setuju akhir baris dinormalkan',
    },
    envGestor: {
      aviso:
        'Berkas .env diedit di variabel proyek, dengan alur rahasianya. Tombol ini membuka .env di akar proyek, yang mungkin bukan berkas yang Anda coba buka.',
      boton: 'Buka .env di akar proyek',
    },
    huellaPerdida: 'Tersimpan, tetapi sidik jari baru tidak dapat dibaca: berkas dimuat ulang.',
    confirmarGuardar: {
      titulo: 'Simpan perubahan',
      texto: (nombre) =>
        `${nombre} akan ditulis. Sebelumnya, salinan isi yang ada di disk saat ini disimpan di folder data WolfCore Dev.`,
      boton: 'Simpan dengan salinan cadangan',
    },
    refuerzo: {
      abrirTitulo: 'Berkas sensitif',
      guardarTitulo: 'Simpan berkas sensitif',
      secreto:
        'Berkas ini tampaknya berisi rahasia (kunci privat, token, atau kredensial). Isinya akan ditampilkan di layar.',
      datosReales:
        'Berkas ini milik situs yang ditandai memuat data nyata. Perubahan yang salah dapat memengaruhi informasi nyata.',
      instruccion: (nombre) => `Untuk melanjutkan, ketik nama berkas: ${nombre}`,
      etiqueta: 'Nama berkas',
      abrirBoton: 'Tetap buka',
      guardarBoton: 'Tetap simpan',
    },
    cambioExterno: {
      titulo: 'Berkas berubah di luar editor',
      texto:
        'Program lain mengubahnya sejak Anda membukanya, jadi tidak ada yang disimpan. Anda dapat memuat ulang (perubahan Anda hilang) atau menimpanya dengan yang Anda miliki di sini.',
      recargar: 'Muat ulang dan buang perubahan saya',
      sobrescribir: 'Timpa…',
      sobrescribirTitulo: 'Timpa berkas',
      sobrescribirTexto:
        'Perubahan yang dibuat program lain akan hilang. Isinya saat ini akan tetap ada di salinan cadangan.',
      sobrescribirBoton: 'Ya, timpa',
      volver: 'Kembali',
    },
    descartar: {
      titulo: 'Perubahan belum disimpan',
      texto:
        'Ada perubahan yang belum disimpan di editor. Jika Anda melanjutkan, perubahan itu hilang.',
      confirmar: 'Buang perubahan',
      seguir: 'Lanjutkan mengedit',
    },
    cm: {
      'Control character': 'Karakter kontrol',
      'Selection deleted': 'Pilihan dihapus',
      'Go to line': 'Ke baris',
      go: 'pergi',
      Find: 'Cari',
      Replace: 'Ganti',
      next: 'berikutnya',
      previous: 'sebelumnya',
      all: 'semua',
      'match case': 'cocokkan huruf besar/kecil',
      regexp: 'regexp',
      'by word': 'per kata',
      replace: 'ganti',
      'replace all': 'ganti semua',
      close: 'tutup',
      'current match': 'kecocokan saat ini',
      'on line': 'di baris',
      'replaced match on line $': 'kecocokan di baris $ diganti',
      'replaced $ matches': '$ kecocokan diganti',
      'folded code': 'kode terlipat',
      unfold: 'buka lipatan',
      to: 'sampai',
    },
  },
  limpiezaDisco: {
    analizandoLargo:
      'Menganalisis disk: bisa memakan waktu setengah menit. Anda dapat membatalkan kapan saja.',
    nadaQueLiberar:
      'Yang ditandai tidak membebaskan ruang (0 B): tidak ada yang perlu dibersihkan.',
    intro:
      'Pertama menganalisis dan menampilkan berapa banyak yang dimakan tiap item. Tidak ada yang dihapus sampai Anda mengonfirmasi, dan tidak pernah berjalan sendiri atau di latar belakang.',
    analizar: 'Analisis',
    analizando: 'Menganalisis…',
    cancelarAnalisis: 'Batal',
    analisisCancelado: 'Analisis dibatalkan: hanya kategori yang selesai yang ditampilkan.',
    ilegibles: (n: number) =>
      `${n} item tidak dapat dibaca (tanpa izin atau sedang dipakai) dan dilewati.`,
    vacio: 'Tidak ada yang perlu dibersihkan.',
    categorias: {
      temp: {
        nombre: 'Berkas sementara',
        ayuda:
          'Berkas di folder TEMP Anda yang berusia lebih dari 24 jam. Dihapus permanen; akan dibuat ulang dengan sendirinya.',
      },
      'cache-chrome': {
        nombre: 'Cache Google Chrome',
        ayuda: 'Hanya folder cache tiap profil; tidak pernah cookie, kata sandi, atau riwayat.',
      },
      'cache-edge': {
        nombre: 'Cache Microsoft Edge',
        ayuda: 'Hanya folder cache tiap profil; tidak pernah cookie, kata sandi, atau riwayat.',
      },
      'cache-brave': {
        nombre: 'Cache Brave',
        ayuda: 'Hanya folder cache tiap profil; tidak pernah cookie, kata sandi, atau riwayat.',
      },
      'cache-firefox': {
        nombre: 'Cache Firefox',
        ayuda: 'Hanya folder cache2 tiap profil; tidak pernah cookie, kata sandi, atau riwayat.',
      },
      'wolfcore-descargas': {
        nombre: 'Unduhan tersimpan WolfCore Dev',
        ayuda: 'Arsip lepas yang tidak dipakai lagi. Dikirim ke tempat sampah.',
      },
      'wolfcore-registros': {
        nombre: 'Log WolfCore Dev',
        ayuda: 'Log yang berusia lebih dari 30 hari. Dikirim ke tempat sampah.',
      },
      prefetch: {
        nombre: 'Windows Prefetch',
        ayuda:
          'Opsional. Windows membuatnya ulang, tetapi memerlukan WolfCore Dev berjalan sebagai administrator.',
      },
      papelera: {
        nombre: 'Recycle Bin',
        ayuda: 'Mengosongkan Recycle Bin di semua drive. Tidak dapat dibatalkan.',
      },
    },
    bloqueos: {
      'navegador-abierto':
        'Peramban terbuka atau berjalan di latar belakang: tutup sepenuhnya untuk membersihkan cache-nya (di Edge, matikan juga dorongan startup dan ekstensi latar belakang)',
      'requiere-admin': 'Memerlukan WolfCore Dev berjalan sebagai administrator',
      'ruta-vetada': 'Jalur dilindungi: tidak dibersihkan',
      'temp-no-seguro':
        'Variabel TEMP mengarah ke folder yang bukan folder sementara pengguna (Dokumen, seluruh drive, jalur jaringan…): tidak dibersihkan',
    },
    borradoDefinitivo: 'Dihapus permanen (dibuat ulang dengan sendirinya)',
    borradoPapeleraVaciar: 'Dihapus permanen: tidak dapat dipulihkan',
    borradoPapelera: 'Dikirim ke tempat sampah sistem',
    archivos: (n) => (n === 1 ? '1 berkas' : `${n} berkas`),
    carpetas: 'Menurut folder',
    truncado:
      'Analisis berhenti pada batas (berkas, folder yang dipindai, atau waktu) agar tidak terlalu lama: sebenarnya ada lebih banyak dari yang ditampilkan.',
    marcadas: (n, t) => `${n} dari ${t} kategori dipilih`,
    total: (b) => `Sekitar ${b} akan dibebaskan`,
    limpiando: 'Membersihkan…',
    progresoArchivos: (a, b) => `${a} dari ${b} berkas diproses`,
    progresoBytes: (a, b) => `${a} dibebaskan dari sekitar ${b}`,
    limpiar: 'Bersihkan yang dipilih',
    confirmarTitulo: 'Bersihkan kategori ini?',
    confirmarTexto: (n) => `${n} kategori akan dibersihkan.`,
    vaciarPapeleraAviso: 'Mengosongkan Recycle Bin tidak dapat dibatalkan.',
    confirmarDefinitivo: 'TEMP dan cache dihapus permanen (dibuat ulang dengan sendirinya).',
    confirmarPapelera: 'Log dan unduhan WolfCore Dev masuk ke tempat sampah.',
    confirmarPrefetch:
      'Prefetch: Windows membuatnya ulang, tetapi peluncuran pertama program mungkin sedikit lebih lambat.',
    confirmar: 'Ya, bersihkan',
    cancelar: 'Batal',
    detener: 'Hentikan pembersihan',
    resultadoTitulo: 'Hasil',
    liberado: (b) => `Dibebaskan: ${b}`,
    enPapelera: (b) =>
      `Dari jumlah itu, ${b} ada di tempat sampah (ruang kembali saat Anda mengosongkannya).`,
    saltados: (n) => `${n} berkas dilewati`,
    cancelado: 'Pembersihan dibatalkan: yang sudah dihapus tetap terhapus.',
    topeEjecucion:
      'Batas eksekusi ini tercapai (berkas atau waktu): analisis dan bersihkan lagi untuk melanjutkan.',
    registroFallido:
      'Log pembersihan tidak dapat ditulis lagi, jadi pembersihan berhenti: yang dihapus dicatat hingga titik itu.',
    motivos: {
      'en-uso': 'Sedang dipakai',
      enlace: 'Tautan atau titik reparse (tidak diikuti)',
      protegido: 'Dilindungi (.env, FlyEnv, atau sejenisnya)',
      cambio: 'Berubah sejak analisis',
      'sin-papelera': 'Tempat sampah tidak tersedia',
      ilegible: 'Tidak dapat dibaca',
      error: 'Kesalahan saat menghapus',
    },
    verRegistros: 'Lihat log',
    registroEn: (r) => `Log pembersihan ini: ${r}`,
    otraVez: 'Mulai dari awal',
    protegidas:
      'Tidak pernah disentuh: data, cadangan, proyek, basis data, atau berkas .env. Tautan tidak diikuti dan tidak ada yang di luar jalur dalam daftar ini yang disentuh.',
    analizandoProgreso: (hechas: number, total: number) =>
      `Kategori yang dianalisis: ${hechas} dari ${total}. Setiap kategori muncul di bawah segera setelah selesai.`,
  },
  temasUi: {
    modo: 'Cara memilih tema',
    modoFijo: 'Pilih tema',
    modoSistema: 'Ikuti sistem',
    modoSistemaAyuda:
      'Tema berganti mengikuti mode terang atau gelap sistem Anda. Klik tema terang untuk mode terang dan tema gelap untuk mode gelap.',
    paraClaro: 'Mode terang',
    paraOscuro: 'Mode gelap',
    buscar: 'Cari tema',
    sinResultados: 'Tidak ada tema yang cocok dengan pencarian.',
    grupos: { claro: 'Terang', oscuro: 'Gelap', degradado: 'Dengan gradien' },
    grupoDegradadoAyuda:
      'Gradien lembut di latar belakang dan kartu padat di atasnya, agar teks tetap tajam.',
    nombres: {
      claro: 'WolfCore Terang',
      oscuro: 'WolfCore Gelap',
      aurora: 'Aurora',
      atardecer: 'Senja',
      oceano: 'Samudra',
      bosque: 'Hutan',
      lavanda: 'Lavender',
      medianoche: 'Tengah malam',
    },
    elegir: (nombre: string) => `Gunakan tema ${nombre}`,
    activo: 'Digunakan',
    origen: (nombre: string, licencia: string) => `Palet ${nombre} · ${licencia}`,
    propio: 'Tema WolfCore',
    acentoDelTema: 'Dari tema',
    cristalSoloWolfcore: 'Hanya tersedia di tema WolfCore Terang dan Gelap.',
    masTemas: 'Tema lainnya…',
    personalizar: 'Sesuaikan daftar',
    personalizarAyuda:
      'Centang tema yang ingin Anda lihat. Tema yang disembunyikan hilang dari galeri dan menu; Anda dapat menampilkannya lagi kapan saja.',
    listo: 'Selesai',
    conteo: (visibles: number, total: number) => `${visibles} dari ${total} terlihat`,
    mostrarTodos: 'Tampilkan semua',
    enLista: (nombre: string) => `Tampilkan tema ${nombre} di daftar`,
    oculto: 'Disembunyikan',
    fijo: 'Tetap',
    fijoBase: 'Tema dasar WolfCore selalu ditampilkan.',
    fijoActivo: 'Tema ini sedang digunakan sehingga tidak dapat disembunyikan.',
    fijoSistema: 'Tema ini dipakai untuk «Ikuti sistem» sehingga tidak dapat disembunyikan.',
  },
  grabacionExtra: {
    resolucion: 'Resolusi keluaran',
    resoluciones: {
      original: 'Asli',
      '2160': '4K (2160p)',
      '1440': '1440p',
      '1080': '1080p',
      '720': '720p',
      '480': '480p',
    },
    esquinas: {
      'inf-der': 'Kanan bawah',
      'inf-izq': 'Kiri bawah',
      'sup-der': 'Kanan atas',
      'sup-izq': 'Kiri atas',
    },
    tamanos: { pequena: 'Kecil', mediana: 'Sedang', grande: 'Besar' },
    agrandar: 'Perbesar jika sumber lebih kecil',
    agrandarAyuda:
      'Tanpa ini, sumber yang lebih kecil dari resolusi pilihan direkam dalam ukurannya sendiri (memperbesar tidak menambah detail).',
    estimacionSinOrigen: 'Pilih yang direkam untuk melihat perkiraan ukuran per menit.',
    formato: 'Format',
    mp4NoDisponible: 'MP4 tidak tersedia di komputer ini: direkam dalam WebM.',
    formatoAyuda:
      'WebM (VP9 dengan Opus) selalu berfungsi. MP4 (H.264 dengan AAC) dikodekan oleh aplikasi sendiri, tanpa program luar, dan bisa diputar di hampir semua pemutar.',
    camara: 'Lapisan webcam',
    camaraAyuda: 'Memakai kamera bawaan; sistem bisa meminta izin. Hanya menyala selama merekam.',
    camaraEsquina: 'Sudut kamera',
    camaraTamano: 'Ukuran kamera',
    soloWindows: 'Hanya Windows',
    windowsMac: 'Windows dan macOS',
    clicsNota:
      'Menyorot klik dan menampilkan tombol tidak tersedia: di luar aplikasi, sistem tidak mengizinkan membacanya dengan andal tanpa program terpisah.',
    formatoNota:
      'Disimpan sebagai WebM atau, jika komputer Anda mendukung, MP4. Di pratinjau Anda bisa memotong awal dan akhir serta mengekspor GIF pendek. Semuanya terjadi di komputer ini: tidak ada yang diunggah.',
    alternativaNota: 'Jika lebih suka, sistem Anda juga punya perekam sendiri:',
    editar: 'Potong dan ekspor',
    inicio: 'Awal (dtk)',
    fin: 'Akhir (dtk)',
    marcarInicio: 'Awal di sini',
    marcarFin: 'Akhir di sini',
    rangoInvalido: 'Pilih awal sebelum akhir, dengan jarak minimal setengah detik.',
    recortar: 'Potong',
    recortarAyuda:
      'Bagian yang dipilih direkam ulang (selama durasinya) dan menggantikan rekaman yang belum disimpan.',
    recortada: 'Selesai: rekaman sudah dipotong.',
    cancelar: 'Batal',
    gif: 'GIF',
    gifFps: 'Bingkai per detik',
    gifAncho: 'Lebar',
    gifExportar: 'Ekspor GIF…',
    gifGuardado: 'GIF disimpan di',
    errorEdicion: 'Tidak bisa diselesaikan. Coba bagian yang lebih pendek.',
    vistaFormatoNota: 'WebM terbuka di peramban dan VLC; MP4 di hampir semua pemutar.',
    estimacion: (ancho: number, alto: number, fps: number, tamano: string) =>
      `Keluaran ${ancho}×${alto} pada ${fps} fps: sekitar ${tamano} per menit.`,
    recortando: (pct: number) => `Memotong… ${pct}%`,
    gifAyuda: (max: number) => `Dari bagian yang dipilih, paling lama ${max} dtk dan tanpa suara.`,
    gifProgreso: (n: number, total: number) => `Bingkai ${n} dari ${total}…`,
    gifRecortado: (max: number) =>
      `Bagian lebih dari ${max} dtk: GIF hanya memakai ${max} dtk pertama.`,
  },
  preferencias: {
    efectoCristal: 'Efek kaca',
    efectoCristalAyuda:
      'Latar gradasi lembut dan permukaan agak tembus pandang, tanpa efek buram agar teks tetap tajam. Mati sendiri jika komputer Anda meminta transparansi lebih sedikit.',
    traduccionParcial: 'Terjemahan sebagian',
    idiomas: {
      vi: 'Tiếng Việt',
      th: 'ไทย',
      sv: 'Svenska',
      cs: 'Čeština',
      ro: 'Română',
      el: 'Ελληνικά',
    },
    asistente: 'Tur selamat datang',
    asistenteAyuda: 'Tonton lagi tur layar utama: layanan, proyek, basis data, alat, dan Doctor.',
    asistenteAbrir: 'Tonton tur',
    avanzadas: 'Tampilkan bagian lanjutan',
    avanzadasAyuda:
      'Menambahkan layar yang jarang dipakai ke bilah samping, seperti Kontainer. Juga dapat dijangkau dengan Ctrl+K.',
    animacionInicio: 'Animasi awal',
    animacionInicioAyuda:
      'Menggambar logo dengan goresan bercahaya saat aplikasi dibuka. Klik untuk melewatinya. Jika Windows meminta pengurangan gerakan, hanya pudar singkat yang ditampilkan.',
  },
  paleta: {
    irAServicio: (nombre) => `Buka layanan ${nombre}`,
    irAProyecto: (nombre) => `Buka proyek ${nombre}`,
    versionesDe: (nombre) => `Versi ${nombre}`,
    asistente: 'Tonton tur selamat datang',
  },
  env: { bloques: { meilisearch: 'Meilisearch (dengan kuncinya)' } },
  estadosVacios: {
    basesSinMotor: {
      titulo: 'Belum ada mesin basis data',
      texto:
        'Pasang MySQL, MariaDB, PostgreSQL, atau MongoDB dari Layanan untuk membuat dan mengelola basis data proyek Anda.',
      accion: 'Buka Layanan',
      externos: (n: string) =>
        `Komputer ini sudah memiliki ${n} dari program lain, tetapi WolfCore Dev tidak mengelola mesin eksternal. Pasang mesin sendiri dari Layanan untuk membuat, mencadangkan, dan memulihkan basis data di sini.`,
    },
    serviciosVacio: {
      titulo: 'Belum ada layanan terpasang',
      texto:
        'Layanan (Nginx, PHP, basis data…) adalah yang menjalankan situs Anda. Mulailah dengan Nginx dan PHP, atau dengan basis data.',
      accion: 'Pasang layanan',
    },
    registrosSinFuentes: {
      titulo: 'Belum ada log',
      texto:
        'Log muncul begitu layanan, situs, atau proses menulis baris pertamanya. Nyalakan layanan lalu kembali.',
      accion: 'Buka Layanan',
    },
    registrosElegir: {
      titulo: 'Pilih log',
      texto: 'Pilih sumber di pemilih di atas untuk mengikuti barisnya secara langsung.',
      accion: '',
    },
    depuracionVacio: {
      titulo: 'Belum ada dump yang masuk',
      texto:
        'Saat situs menjalankan dump(), dd(), atau wd(), dump-nya langsung muncul di sini. Buka situs Anda dan jalankan kode itu.',
      accion: '',
    },
    depuracionApagado: {
      titulo: 'Penangkapan mati',
      texto:
        'Dengan penangkapan menyala, panggilan dump() dan dd() situs Anda tiba di sini tanpa menyentuh peramban. Nyalakan dan jalankan sebuah situs.',
      accion: 'Nyalakan penangkapan',
    },
    depuracionElegir: {
      titulo: 'Pilih dump',
      texto: 'Pilih dump dari daftar untuk melihat isi, berkas, dan URL sumbernya.',
      accion: '',
    },
    erroresVacio: {
      titulo: 'Tidak ada kesalahan di log',
      texto:
        'Kesalahan PHP, Nginx, dan proyek muncul di sini, dikelompokkan, begitu ditulis. Daftar kosong adalah kabar baik.',
      accion: '',
    },
    erroresElegir: {
      titulo: 'Pilih kesalahan',
      texto: 'Pilih kesalahan dari daftar untuk melihat jejaknya dan membuka berkas di editor.',
      accion: '',
    },
    doctorSinRevision: {
      titulo: 'Belum ada pemeriksaan',
      texto:
        'Doctor memeriksa port, hosts, sertifikat, dan versi, dan memberi tahu cara memperbaiki yang gagal. Jalankan pemeriksaan pertama.',
      accion: 'Periksa sekarang',
    },
    doctorSinHallazgos: {
      titulo: 'Semua baik',
      texto:
        'Pemeriksaan terakhir tidak menemukan masalah. Periksa lagi jika ada yang berhenti merespons.',
      accion: 'Periksa lagi',
    },
    contenedoresVacio: {
      titulo: 'Tidak ada kontainer',
      texto:
        'Kontainer Docker atau Podman di komputer ini muncul di sini. Buat satu dengan docker run atau docker compose lalu tekan Segarkan.',
      accion: 'Segarkan',
    },
    avisos: {
      titulo: 'Tidak ada pemberitahuan',
      texto:
        'Gangguan layanan, port yang sibuk, dan sertifikat yang akan kedaluwarsa akan muncul di sini.',
      accion: '',
    },
    instantaneas: {
      titulo: 'Belum ada snapshot',
      texto:
        'Snapshot menyimpan keadaan basis data ini agar Anda dapat kembali jika terjadi masalah. Buat yang pertama dengan tombol di atas.',
      accion: '',
    },
    basesSinBases: {
      titulo: 'Server ini tidak memiliki basis data sendiri',
      texto: 'Buat basis data untuk proyek Anda atau impor dump yang ada.',
      accion: 'Buat basis data',
    },
    iaNube: {
      titulo: 'Belum ada penyedia AI',
      texto:
        'Penyedia (OpenAI, Anthropic, OpenRouter, dan lainnya) memungkinkan agen Anda memakai model cloud. Kunci disimpan terenkripsi di komputer ini.',
      accion: 'Tambahkan penyedia sendiri',
    },
    iaSinModelos: {
      titulo: 'Belum ada model lokal',
      texto: 'Unduh model dari daftar di bawah untuk memakainya secara luring.',
      accion: '',
    },
    versiones: {
      titulo: 'Tidak ada versi untuk ditampilkan',
      texto: 'Daftar diunduh dari katalog resmi. Periksa koneksi Anda dan segarkan daftar.',
      accion: 'Segarkan daftar',
    },
    buscar: {
      titulo: 'Tidak ada kecocokan',
      texto:
        'Tidak ada di folder yang cocok dengan pencarian Anda. Coba kata lain, hapus centang “Cocokkan huruf besar/kecil”, atau tinjau filter berkas.',
      accion: '',
    },
  },
  asistenteInicio: {
    animacionNota:
      'Jika Anda tidak ingin animasi logo saat aplikasi dibuka, matikan di Pengaturan › Tampilan.',
    titulo: 'Tur selamat datang',
    saltar: 'Lewati',
    terminar: 'Mulai',
    cerrar: 'Tutup tur',
    reabrir: 'Tekan Esc untuk keluar. Anda dapat menontonnya lagi dari Pengaturan › Tampilan.',
    ir: (destino) => `Buka ${destino}`,
    pasos: {
      bienvenida: {
        titulo: 'Selamat datang di WolfCore Dev',
        texto:
          'Lingkungan pengembangan lokal Anda dalam satu jendela: layanan, situs .test dengan HTTPS, basis data, email, dan alat. Tur ini hanya semenit dan tidak mengubah apa pun di komputer Anda.',
      },
      servicios: {
        titulo: 'Layanan',
        texto:
          'Nyalakan Nginx, PHP, dan basis data di sini dengan sebuah sakelar. Jika belum terpasang, tab Versi mengunduhnya dengan checksum yang terverifikasi.',
      },
      proyectos: {
        titulo: 'Proyek',
        texto:
          'Buat proyek baru atau impor folder atau repositori. Setiap situs mendapat alamat .test sendiri dengan HTTPS.',
      },
      bases: {
        titulo: 'Basis data',
        texto:
          'Buat basis data, impor dan ekspor dump, serta cadangkan dan pulihkan tanpa meninggalkan aplikasi.',
      },
      herramientas: {
        titulo: 'Alat dan Ctrl+K',
        texto:
          'Editor, pencarian, perbandingan, kata sandi, gambar, dan lainnya, dikelompokkan per bagian. Tekan Ctrl+K di layar mana pun untuk melompat ke yang Anda butuhkan.',
      },
      doctor: {
        titulo: 'Doctor',
        texto:
          'Memeriksa port, hosts, sertifikat, dan versi, serta menyarankan cara memperbaiki yang gagal. Buka saat ada yang tidak merespons.',
      },
      listo: {
        titulo: 'Semua siap',
        texto:
          'Mulailah dengan menyalakan layanan atau membuat proyek pertama Anda. Anda dapat menonton tur ini lagi dari Pengaturan › Tampilan.',
      },
    },
  },
  perfiles: {
    avisos: { instancia_no_incluida: p11cId.ui.respaldo.instanciaNoIncluida },
    asistente: {
      versiones: {
        sustituida: (v) => `Tidak ada lagi di katalog: ${v} akan dipasang sebagai gantinya.`,
      },
      resultado: { sustituida: (v) => `${v} dipasang sebagai pengganti versi profil.` },
    },
    motivos: {
      version_sustituida:
        'Versi itu tidak ada lagi di katalog: versi terbaru dari versi minor yang sama (misalnya, 8.3) dipasang.',
    },
  },
  inspectorHttp: {
    intro:
      'Terima webhook dan permintaan uji di alamat pada komputer ini dan lihat seketika. Semuanya tetap di memori: tidak ada yang ditulis ke disk kecuali Anda mengekspornya.',
    control: 'Kontrol inspektur',
    escuchando: 'Mendengarkan hanya di komputer ini (127.0.0.1)',
    detenido: 'Dihentikan',
    puerto: 'Port',
    puertoAuto: 'Otomatis',
    iniciar: 'Mulai',
    detener: 'Hentikan',
    urlCubo: 'Kirim ke',
    copiarUrl: 'Salin alamat',
    tunelActivo: 'Terbuka di internet:',
    tunel: 'Buka dengan tunnel',
    respuestaBoton: (codigo: number) => `Respons: ${codigo}`,
    exportar: 'Ekspor',
    exportarJson: 'JSON',
    exportarHar: 'HAR (alat pengembang browser)',
    exportado: 'File disimpan. Header sensitif disembunyikan.',
    limpiar: 'Bersihkan',
    recuento: (n: number, tam: string) => `${n} permintaan · ${tam}`,
    tope: 'Disimpan paling banyak 200 permintaan atau 20 MB (yang terlama keluar lebih dulu) dan 1 MB isi per permintaan. Berhenti saat alat atau aplikasi ditutup.',
    vacioTitulo: 'Belum ada yang masuk',
    vacioTextoActivo:
      'Kirim permintaan ke alamat di atas: permintaan akan langsung muncul di sini.',
    vacioTextoApagado: 'Tekan “Mulai” untuk menerima permintaan di alamat lokal.',
    ejemplo: 'Coba dari terminal',
    lista: 'Permintaan diterima',
    detalle: 'Detail permintaan',
    seleccione: 'Pilih permintaan untuk melihat detailnya.',
    desde: (ip: string, hora: string) => `dari ${ip} · ${hora}`,
    copiarCurl: 'Salin sebagai cURL',
    curlCopiado: 'cURL disalin; nilai sensitif ditampilkan sebagai <secreto>.',
    curlConSecretos: 'cURL disalin dengan nilai sensitif yang Anda tampilkan.',
    pestanas: {
      cuerpo: 'Isi',
      cabeceras: 'Header',
      consulta: 'Query',
      firma: 'Tanda tangan',
      reenviar: 'Kirim ulang',
    },
    sinCuerpo: 'Permintaan tidak memiliki isi.',
    sinConsulta: 'Permintaan tidak memiliki parameter query.',
    verComo: 'Lihat sebagai',
    vistas: { json: 'JSON', form: 'Formulir', texto: 'Teks', hex: 'Hex' },
    tamanoCuerpo: (tam: string, tipo: string) => `${tam} · ${tipo}`,
    truncado: (tam: string) => `Isi dipotong: MB pertama dari ${tam} disimpan.`,
    hexRecortado: (tam: string) => `Menampilkan ${tam} pertama.`,
    oculta: 'Disembunyikan karena sensitif',
    mostrar: 'Tampilkan',
    ocultar: 'Sembunyikan',
    firma: {
      esquema: 'Penyedia tanda tangan',
      github: 'GitHub',
      stripe: 'Stripe',
      generica: 'HMAC-SHA256',
      cabecera: 'Header berisi tanda tangan',
      secreto: 'Secret webhook',
      verificar: 'Verifikasi',
      ayuda:
        'GitHub menandatangani di X-Hub-Signature-256 dan Stripe di Stripe-Signature. Secret hanya dipakai untuk pemeriksaan ini: tidak disimpan maupun dicatat.',
      ok: 'Tanda tangan valid: isi tidak diubah dan dikirim oleh pihak yang mengetahui secret.',
      noCoincide: 'Tanda tangan tidak cocok dengan secret tersebut.',
      sinCabecera: (c: string) => `Permintaan tidak memiliki header ${c}.`,
      truncado: 'Tidak dapat diperiksa: isi dipotong.',
      formato: 'Header tanda tangan tidak sesuai format yang diharapkan.',
      antigua: (s: number) =>
        `Stempel waktu yang ditandatangani berumur ${s} dtk: Stripe menolak yang lebih lama dari 300 dtk.`,
    },
    reenviarAyuda:
      'Dikirim dengan metode, header, dan isi yang sama ke URL yang Anda tulis (hanya http dan https; paling lama 10 dtk).',
    incluirSensibles: (n: number) => `Sertakan header sensitif (${n})`,
    incluirSensiblesAviso:
      'Authorization, Cookie, dan tanda tangan akan dikirim apa adanya ke URL tujuan: lakukan hanya jika URL itu milik Anda.',
    cabeceraNoValida: (n: string) =>
      `Header tidak valid: ${n}. Nilainya hanya menerima karakter Latin (tanpa “€”, “✓”, atau emoji).`,
    noReenviable: 'Permintaan ini tidak dapat dikirim ulang: isinya dipotong atau biner.',
    urlDestino: 'URL tujuan',
    urlDestinoEj: 'Mis.: http://localhost:8000/webhook',
    reenviar: 'Kirim ulang',
    respuestaTitulo: 'Respons untuk pengirim',
    respuestaAyuda:
      'Yang diterima pengirim permintaan: kode status, header, dan isi (hingga 64 KB).',
    codigo: 'Kode status',
    cabeceras: 'Header',
    cuerpo: 'Isi',
    guardarRespuesta: 'Simpan respons',
    respuestaGuardada: 'Respons disimpan.',
    tuneles: {
      titulo: 'Inspektur webhook',
      inactivo:
        'Inspektur tidak sedang mendengarkan. Mulai di Alat › Klien HTTP › Inspektur webhook, lalu tekan lagi “Buka dengan tunnel”.',
      texto: (p: number) =>
        `Mendengarkan di port ${p} komputer ini. Tunnel memberinya alamat publik untuk menerima webhook sungguhan dari GitHub, Stripe, atau layanan lain.`,
      puerto: 'Port lokal',
      publica: 'Alamat publik',
      proveedor: 'Penyedia',
      abrir: 'Buka tunnel',
      abriendo: 'Membuka…',
      cerrar: 'Tutup tunnel',
      volver: 'Kembali ke inspektur',
      detener: 'Hentikan inspektur',
      nota: 'Tunnel ditutup saat Anda menghentikan inspektur atau menutup aplikasi.',
      confirmarTitulo: 'Buka inspektur ke internet?',
      confirmarTexto: (p: number) =>
        `Siapa pun yang memiliki alamat ini dapat mengirim permintaan ke port ${p} komputer ini dan akan menerima respons yang dikonfigurasi. Tidak ada bagian lain dari komputer yang terbuka.`,
    },
  },
  registroSql: {
    boton: 'Log kueri',
    titulo: (nombre: string) => `Log kueri · ${nombre}`,
    descripcion:
      'Mencatat setiap kueri yang diterima server agar Anda dapat melihat secara langsung apa yang dilakukan aplikasi Anda. Ini adalah perubahan untuk seluruh server dan hanya tersedia di server yang dikelola WolfCore Dev.',
    cargando: 'Membaca status log…',
    estadoTitulo: 'Status log',
    estadoActivo: 'Mencatat semua kueri',
    estadoApagado: 'Log nonaktif',
    apagaEn: (min: number) => `Mati otomatis dalam ${min} min.`,
    fines: {
      usuario: 'Anda mematikannya.',
      plazo: 'Mati otomatis saat waktunya habis.',
      tope: 'Mati otomatis saat mencapai batas ukuran.',
      arranque: 'Mati otomatis: log ini masih menyala dari sesi sebelumnya.',
      cierre: 'Dimatikan saat aplikasi ditutup.',
    },
    noGestionada:
      'Server ini tidak dikelola WolfCore Dev: menyalakan log-nya akan mengubah konfigurasi program lain, jadi fitur ini tidak ditawarkan di sini.',
    avisoSensible:
      'Log menyimpan setiap kueri beserta nilainya (email, kata sandi ter-hash, data pribadi) dan cepat membesar: gunakan hanya selama Anda memerlukannya. Log mati otomatis, memiliki batas ukuran, dan disimpan di folder log WolfCore Dev.',
    avisoSinValores:
      'Server ini memiliki basis data dengan data nyata: kueri ditampilkan tanpa nilainya. Log mati otomatis dan memiliki batas ukuran.',
    minutos: 'Matikan setelah (min)',
    activar: 'Nyalakan log',
    desactivar: 'Matikan log',
    borrar: 'Hapus log',
    tamano: (actual: string, tope: string) => `File: ${actual} dari maksimal ${tope}`,
    confirmarTitulo: 'Ubah log untuk seluruh server?',
    confirmarBorrarTitulo: 'Hapus file log?',
    confirmarActivar: (nombre: string, min: number) =>
      `${nombre} akan mencatat semua kueri di semua basis datanya selama ${min} min, lalu mati otomatis.`,
    confirmarDesactivar: (nombre: string) => `${nombre} akan berhenti mencatat kueri.`,
    confirmarBorrar:
      'File berisi kueri yang tercatat akan dihapus. Tindakan ini tidak dapat dibatalkan.',
    confirmarBorrarPg:
      'Di PostgreSQL, kueri masuk ke log milik layanan itu sendiri: log tersebut akan dikosongkan seluruhnya, termasuk pesan saat mulai. Tindakan ini tidak dapat dibatalkan.',
    confirmarBoton: 'Ya, ubah',
    activado: 'Log dinyalakan.',
    desactivado: 'Log dimatikan.',
    borrado: 'File log dihapus.',
    filtroTexto: 'Filter menurut teks',
    filtroBase: 'Basis data',
    filtroTipo: 'Jenis pernyataan',
    umbral: 'Lambat mulai (ms)',
    pausar: 'Jeda',
    seguir: 'Lanjutkan',
    limpiarVista: 'Bersihkan tampilan',
    sinDuracion:
      'MySQL dan MariaDB tidak mencatat durasi di log ini: untuk kueri yang lambat, gunakan “Kueri lambat”.',
    sinCoincidencias: 'Tidak ada kueri yang cocok dengan filter',
    vacioTitulo: 'Belum ada kueri',
    vacioActivo: 'Gunakan aplikasi Anda: kueri akan muncul di sini dalam beberapa detik.',
    vacioApagado: 'Nyalakan log untuk melihat kueri secara langsung.',
    columnas: { hora: 'Waktu', base: 'Basis data', tipo: 'Jenis', duracion: 'Durasi', sql: 'SQL' },
    tipos: {
      select: 'Baca',
      insert: 'Sisip',
      update: 'Perbarui',
      delete: 'Hapus',
      ddl: 'Struktur',
      transaccion: 'Transaksi',
      otra: 'Lainnya',
    },
    lenta: 'Lambat',
    sqlOculto: 'SQL disembunyikan (tidak dapat ditampilkan tanpa nilai)',
  },
  consultasLentas: {
    boton: 'Kueri lambat',
    titulo: (motor) => `Kueri lambat di ${motor}`,
    descripcion:
      'Kueri yang memakan waktu lebih lama dari waktu yang Anda pilih, dari yang paling lambat hingga yang paling cepat.',
    cargando: 'Memuat kueri lambat…',
    estadoTitulo: 'Status log',
    estadoActivo: (s) => `Pencatatan menyala: kueri di atas ${s} dtk dicatat.`,
    estadoApagado: 'Pencatatan mati.',
    noGestionada:
      'WolfCore Dev tidak mengelola server ini (misalnya, yang dijalankan program lain): Anda hanya dapat melihatnya di sini, tidak dapat mengubahnya.',
    umbral: 'Catat kueri di atas (detik)',
    activar: 'Nyalakan pencatatan',
    aplicarUmbral: 'Ubah waktu',
    desactivar: 'Matikan pencatatan',
    actualizar: 'Baca log lagi',
    confirmarTitulo: 'Ubah pencatatan kueri lambat',
    confirmarActivar: (motor, s) =>
      `Pencatatan akan dinyalakan untuk seluruh server ${motor} (kueri di atas ${s} dtk) dan disimpan di konfigurasinya. Memengaruhi semua basis datanya.`,
    confirmarDesactivar: (motor) =>
      `Pencatatan akan dimatikan untuk seluruh server ${motor} dan disimpan di konfigurasinya. Yang sudah tercatat tetap disimpan.`,
    confirmarBoton: 'Konfirmasikan perubahan',
    cancelar: 'Batal',
    activado: 'Pencatatan kueri lambat dinyalakan',
    desactivado: 'Pencatatan kueri lambat dimatikan',
    privacidad:
      'SQL ditampilkan dengan nilainya diganti “?”, karena dapat berisi data pelanggan yang nyata. Tidak ada dari ini yang keluar dari komputer ini atau ditulis ke log aplikasi.',
    columnas: {
      duracion: 'Durasi',
      filas: 'Baris diperiksa',
      base: 'Basis data',
      fecha: 'Tanggal',
      sql: 'Kueri',
      acciones: 'Tindakan',
    },
    sinBase: 'Tidak dikaitkan',
    verLiteral: 'Tampilkan literal',
    ocultarLiteral: 'Sembunyikan literal',
    literalAviso: 'SQL apa adanya, dengan nilainya',
    sqlOculto: 'SQL disembunyikan',
    sqlOcultoAyuda:
      'Kueri ini tidak dapat ditampilkan tanpa mempertaruhkan data nyata: server ini memiliki basis data dengan data nyata atau kueri tidak dapat dikaitkan dengan aman ke sebuah basis data.',
    copiar: 'Salin',
    copiado: 'Kueri disalin',
    truncado: (n) =>
      `Paling banyak ${n} kueri paling lambat dari ujung log (5 MB terakhir) yang ditampilkan.`,
    vacioTitulo: 'Belum ada kueri lambat yang tercatat',
    vacioTextoApagado:
      'Nyalakan pencatatan dan gunakan situs Anda: kueri yang memakan waktu lebih lama dari waktu yang dipilih akan muncul di sini.',
    vacioTextoActivo:
      'Sejauh ini belum ada kueri yang melewati waktu yang dipilih. Gunakan situs Anda dan baca log lagi.',
  },
  esquemaBd: {
    boton: 'Lihat skema',
    titulo: (base) => `Skema ${base}`,
    descripcion:
      'Hanya baca: tabel, kolom, kunci, dan relasi. Tidak ada data dari tabel Anda yang dibaca.',
    cargando: 'Membaca skema…',
    error: 'Skema basis data tidak dapat dibaca.',
    reintentar: 'Coba lagi',
    buscar: 'Cari tabel',
    tablas: (n) => plural(n, 'tabel'),
    vista: 'tampilan',
    truncado: (n) => `Daftar dipotong menjadi ${n} tabel: basis data memiliki lebih banyak.`,
    sinResultados: 'Tidak ada tabel yang cocok dengan pencarian.',
    elegir: 'Pilih tabel dari daftar untuk melihat kolom, kunci, dan relasinya.',
    columnas: 'Kolom',
    indices: 'Indeks',
    sinIndices: 'Tabel ini tidak memiliki indeks.',
    relaciones: 'Relasi',
    sinRelaciones: 'Tabel ini tidak memiliki relasi dengan tabel lain.',
    salientes: 'Mereferensikan',
    entrantes: 'Direferensikan oleh',
    alBorrar: 'Saat dihapus:',
    alActualizar: 'Saat diperbarui:',
    irA: (tabla) => `Buka tabel ${tabla}`,
    col: {
      nombre: 'Kolom',
      tipo: 'Jenis',
      nulo: 'Boleh kosong',
      defecto: 'Bawaan',
      clave: 'Kunci',
    },
    si: 'Ya',
    no: 'Tidak',
    pk: 'PK',
    unico: 'unik',
    vacioTitulo: 'Basis data ini tidak memiliki tabel',
    vacioTexto:
      'Saat Anda membuat tabel (misalnya, dengan migrasi proyek Anda), tabel itu akan muncul di sini.',
    volverAlDiagrama: 'Kembali ke diagram',
  },
  asistentes: {
    soloConfiguracion: 'Konfigurasi ditemukan; program tidak terdeteksi',
    conectadoPuente: 'Terhubung melalui jembatan wolf mcp: berfungsi selama WolfCore Dev terbuka',
    motivoSinCli:
      'Perlu perintah wolf: tambahkan ke PATH dari Pengaturan (bagian perintah wolf) lalu deteksi ulang.',
    notaPuente:
      'Terhubung melalui jembatan «wolf mcp»: file hanya berisi perintah yang menjalankannya, tidak pernah token, dan tetap berfungsi meski program dibuka sendiri. WolfCore Dev harus terbuka dengan server MCP menyala.',
    pestana: 'Hubungkan asisten',
    explicacion:
      'Dengan menghubungkan, asisten AI Anda (Claude, Codex…) dapat melihat dan mengelola layanan WolfCore Dev Anda; hal yang sensitif selalu meminta konfirmasi Anda.',
    alcance:
      'WolfCore Dev hanya menambahkan atau menghapus entri “wolfcore” miliknya sendiri di konfigurasi setiap program, menyimpan salinan bertanggal terlebih dahulu, dan tidak pernah menulis token Anda di berkas tersebut.',
    notaVariable: 'Agar berfungsi, buka asisten dari WolfCore Dev (AI › Agen › “Buka di proyek”).',
    recargar: 'Deteksi ulang',
    conectado: 'Terhubung: buka dari WolfCore Dev (AI › Agen)',
    conectadoAppGrafica: 'Buka dari WolfCore Dev (AI › Agen) agar dapat terhubung',
    noSePudoLeer: 'Tidak dapat dibaca',
    instalado: 'Terpasang, belum terhubung',
    noInstalado: 'Belum terpasang',
    noCompatible: 'Belum didukung',
    motivoLocales:
      'Ini mengharuskan token disimpan sebagai teks biasa; akan tersedia dengan jembatan yang aman.',
    motivoAppGrafica:
      'Ini adalah aplikasi grafis dan AI › Agen belum dapat membukanya dengan token: “Hubungkan” tetap dinonaktifkan sampai hal itu memungkinkan.',
    motivoIlegible: {
      invalido:
        'Konfigurasinya tidak valid; WolfCore Dev tidak menyentuhnya. Silakan perbaiki atau pulihkan dari salinan.',
      demasiado_grande:
        'Ukuran berkas melebihi 5 MB dan tidak tampak seperti konfigurasi; WolfCore Dev tidak menyentuhnya.',
      sin_acceso: 'Berkas tidak dapat dibuka (izin akses, atau bukan berkas biasa).',
    },
    conectar: 'Hubungkan',
    quitar: 'Putuskan',
    copiar: 'Salin konfigurasi',
    carpeta: 'Buka folder konfigurasi',
    archivo: 'Berkas konfigurasi',
    cambios: 'Inilah yang akan berubah di berkas:',
    omitidas: (n: number) => `… ${n} baris tidak berubah …`,
    titulo: (n: string) => `Hubungkan ${n}`,
    tituloQuitar: (n: string) => `Hapus koneksi ${n}`,
    aceptarConectar: 'Hubungkan',
    aceptarQuitar: 'Hapus koneksi',
    preparando: 'Menyiapkan pratinjau…',
    archivoNuevo: 'Berkas belum ada: akan dibuat.',
    sinCambios: 'Tidak ada yang perlu diubah: sudah seperti ini.',
    copiaPrevia:
      'Sebelum menulis, salinan bertanggal disimpan di samping berkas (5 salinan terakhir dipertahankan).',
    comentarios:
      'Perhatian: komentar di dalam entri “wolfcore” akan hilang. Bagian berkas lainnya tidak berubah.',
    finalesMezclados:
      'Perhatian: berkas ini mencampur akhiran baris (CRLF dan LF) dan karena ditulis ulang seluruhnya, akhiran tersebut akan diseragamkan.',
    hConectado: (n: string) => `${n} terhubung.`,
    hQuitado: (n: string) => `Koneksi ${n} dihapus.`,
    hSinCambios: 'Tidak ada yang berubah.',
    hCopia: (n: string) => `Salinan disimpan: ${n}`,
    hTokenEscrito:
      'Berkas berisi token sebagai teks biasa: salinan menyembunyikannya dan berkas tidak lagi memilikinya.',
    hTokenSigue: (donde: string) =>
      `Token masih tertulis sebagai teks biasa di bagian lain berkas (“${donde}”) dan tidak disentuh: silakan hapus secara manual. Salinan sebelumnya menyimpannya dalam keadaan tersamarkan (***).`,
    hCopiada: 'Konfigurasi disalin (tanpa token).',
  },
  avisoPlegable: {
    verDetalles: 'Lihat detail',
    ocultarDetalles: 'Sembunyikan detail',
    tunelesRapidos: 'Cara kerja tunnel cepat',
    seguridadBuzones: 'Catatan tentang penangkap email dan keamanan',
    sinProveedores: 'Belum ada penyedia SMTP jarak jauh',
  },
  agentes: {
    conectado: 'Terhubung',
    desconectar: 'Putuskan',
    notaMcpTitulo: 'Cara agen mengautentikasi ke MCP',
  },
  actualizaciones: {
    titulo: 'Pembaruan',
    dialogoTitulo: 'Tersedia versi baru WolfCore Dev',
    versiones: (actual: string, nueva: string) =>
      `Versi terpasang: ${actual}. Versi baru: ${nueva}.`,
    notas: 'Yang baru',
    smartscreen:
      'Windows mungkin menampilkan peringatan SmartScreen karena WolfCore Dev belum ditandatangani dengan sertifikat penandatanganan kode. Unduhan diverifikasi dengan checksum (sha512) sebelum dipasang.',
    respaldoSinBases:
      'Sebelum memasang, cadangan pengaturan Anda disimpan. Cadangan itu tidak mencakup basis data maupun kata sandi: buat cadangan basis data sendiri bila perlu. Tidak ada yang dipasang tanpa konfirmasi Anda.',
    masTarde: 'Nanti',
    omitir: 'Lewati versi ini',
    actualizarAhora: 'Perbarui sekarang',
    instalar: 'Pasang dan mulai ulang',
    descargando: (porcentaje: number) => `Mengunduh… ${porcentaje}%`,
    lista:
      'Pembaruan sudah diunduh dan diverifikasi. Saat dipasang, WolfCore Dev akan menutup, terpasang tanpa wizard (Windows mungkin meminta izin administrator), lalu terbuka kembali dengan sendirinya.',
    ajustes: {
      sinClave:
        'Pembaruan dinonaktifkan: versi ini belum memiliki kunci publikasi yang dikonfigurasi, sehingga tidak dapat memeriksa keaslian versi baru. Anda dapat melihat versi yang dipublikasikan di GitHub dan memasangnya secara manual.',
      abrirPagina: 'Buka halaman versi',
      reportar: 'Laporkan masalah atau minta fitur',
      descripcion:
        'WolfCore Dev hanya mencari versi baru di antara yang dipublikasikan secara resmi di GitHub dan tidak pernah memasangnya tanpa konfirmasi Anda.',
      buscarAlAbrir: 'Periksa pembaruan saat dibuka',
      buscarAhora: 'Periksa sekarang',
      alDia: 'WolfCore Dev sudah terbaru.',
      ultima: (fecha: string) => `Terakhir diperiksa: ${fecha}`,
      nunca: 'Belum diperiksa.',
      omitida: (version: string) => `Versi yang dilewati: ${version}`,
      volverAvisar: 'Beri tahu lagi',
    },
  },
  diagramaBd: {
    boton: 'Lihat diagram',
    titulo: (base: string) => `Diagram ${base}`,
    descripcion:
      'Hanya baca: tabel, kunci, dan relasi digambar dengan zoom dan seret. Tidak ada data dari tabel Anda yang dibaca.',
    ayuda:
      'Seret latar belakang untuk berpindah dan gunakan roda mouse untuk memperbesar atau memperkecil. Klik sebuah tabel untuk menyorot relasinya.',
    calculando: 'Menghitung diagram…',
    error: 'Diagram basis data tidak dapat digambar.',
    recortado: (mostradas: number, total: number) =>
      `Menampilkan ${mostradas} dari ${total} tabel: yang paling dekat dengan tabel terpilih. Pilih tabel lain untuk melihatnya beserta relasinya.`,
    fueraDeVista: (n: number) => `Relasi dengan tabel di luar tampilan: ${n}`,
    enfocar: 'Tabel fokus',
    buscar: 'Cari tabel…',
    acercar: 'Perbesar',
    alejar: 'Perkecil',
    ajustar: 'Sesuaikan dengan jendela',
    lienzo: 'Diagram tabel basis data dan relasinya',
    tabla: (nombre: string, columnas: number) => `Tabel ${nombre} (${columnas} kolom)`,
    otrasColumnas: (n: number) => `Kolom lainnya: ${n}`,
    fk: 'FK',
    leyenda:
      'PK: kunci primer. FK: kunci asing. Setiap garis menghubungkan sebuah kolom ke kolom yang dituju; 1:N berarti satu baris tabel tujuan bisa memiliki banyak baris terkait, dan 1:1 hanya satu.',
    esquema: 'Skema',
    todosEsquemas: 'Semua skema',
    exportarSvg: 'Ekspor SVG',
    exportarPng: 'Ekspor PNG',
    exportado: 'Diagram disimpan.',
    errorExportar: 'Diagram tidak dapat diekspor.',
    topeAlcanzado: (n: number) =>
      `Batas ${n} tabel yang dibaca tercapai: basis data memiliki lebih banyak dan tidak muncul di diagram.`,
  },
  /** Respaldo cifrado en una carpeta sincronizada (F9). */
  lobo: {
    abrirEnChat: 'Buka di Chat',
    abrirEnChatAyuda:
      'Zen-Pas hanya menjawab tentang WolfCore Dev. Anda dapat menanyakan ini di Chat, yang tidak melihat program maupun proyek Anda.',
    fijas: {
      saludo:
        'Halo! Saya Zen-Pas, asisten WolfCore Dev. Saya dapat menjelaskan cara memakai aplikasi, arti sebuah galat atau peringatan, dan menyarankan perbaikan. Ada yang bisa saya bantu?',
      gracias: 'Sama-sama! Jika Anda butuh hal lain tentang WolfCore Dev, saya siap membantu.',
      despedida: 'Sampai jumpa! Saat Anda membutuhkan saya, buka saya lewat ikon serigala.',
      ayuda:
        'Saya Zen-Pas, asisten WolfCore Dev. Anda bisa mengobrol dengan saya tentang apa saja: aplikasi, pemrograman, atau pertanyaan apa pun. Saya tidak punya alat: saya tidak mengubah atau menjalankan apa pun sendiri, hanya menjelaskan caranya.',
      sinModelo:
        'Untuk menjawab, saya memerlukan model AI dan saat ini belum ada yang tersedia. Opsi 1 (lokal dan privat): aktifkan Ollama di Layanan lalu pasang model di AI › Model lokal (misalnya llama3.2). Opsi 2: pilih penyedia cloud pada pemilih di bawah.',
    },
    titulo: 'Asisten Zen-Pas',
    abrir: 'Buka Zen-Pas, sang asisten',
    cerrar: 'Tutup Zen-Pas',
    ayudaMover: 'Seret atau gunakan tombol panah untuk memindahkannya; Esc menutup panel',
    soloLectura:
      'Hanya-baca: Zen-Pas melihat manual dan status aplikasi, tetapi tidak mengubah atau menjalankan apa pun.',
    conversacion: 'Percakapan dengan Zen-Pas',
    vacio:
      'Tanyakan apa saja: cara memakai WolfCore Dev, arti sebuah galat, pertanyaan pemrograman, atau hal lain.',
    rechazo:
      'Saya hanya dapat membantu soal WolfCore Dev. Coba ajukan pertanyaan tentang aplikasi.',
    irA: (pantalla: string) => `Buka ${pantalla}`,
    fuentes: 'Sumber dari manual',
    viaLocal: (modelo: string) => `${modelo} menjawab di komputer ini`,
    viaNube: (nombre: string) => `${nombre} menjawab (pertanyaan keluar dari komputer)`,
    nuevaConversacion: 'Percakapan baru',
    ocultar: {
      boton: 'Sembunyikan asisten',
      ayuda:
        'Sembunyikan Zen-Pas. Ia muncul lagi saat Anda menekan «Minta bantuan Zen-Pas» atau dari Pengaturan.',
      mostrar: 'Tampilkan asisten Zen-Pas',
      descripcion:
        'Serigala mengambang yang menjelaskan aplikasi dan kesalahannya. Jika Anda lebih suka tidak melihatnya, Anda dapat menyembunyikannya; ia kembali saat Anda minta bantuan Zen-Pas atau mengaktifkannya di sini.',
    },
    pensando: 'Sedang berpikir…',
    dondeSeProcesa: 'Tempat pemrosesan',
    local: 'Di komputer ini (Ollama)',
    saleDelEquipo: 'keluar dari komputer',
    sinModeloLocal:
      'Ollama belum memiliki model terpasang: pasang satu di AI › Model lokal atau pilih penyedia cloud.',
    avisoNube: (nombre: string) =>
      `Pertanyaan Anda, beberapa kutipan manual, dan ringkasan status tanpa nama akan keluar dari komputer ini menuju ${nombre}. Zen-Pas tidak pernah mengirim kunci atau berkas .env.`,
    aceptoNube: 'Saya mengerti pertanyaan saya keluar dari komputer ini',
    pregunta: 'Pertanyaan Anda',
    ejemplo: 'Contoh: bagaimana cara membuat basis data?',
    cancelar: 'Batal',
    preguntar: 'Tanya',
    enmascarado: 'Sebagian jawaban disembunyikan karena tampak seperti rahasia.',
  },
  copias: {
    titulo: 'Cadangan',
    integra:
      'Cadangan utuh: setiap berkas cocok dengan sidik jari SHA-256-nya. Karena tidak dienkripsi, asalnya tidak dapat diperiksa.',
    sinCifrarTitulo: 'Cadangan tidak terenkripsi',
    sinCifrarTexto:
      'Tidak dienkripsi: asalnya tidak dapat diperiksa. Siapa pun yang dapat menulis ke tujuan bisa meletakkannya di sana. Buka hanya jika Anda yakin itu milik Anda.',
    sinCifrarAbrir: 'Tetap buka',
    soloNube: (n: number) =>
      n === 1
        ? '1 berkas yang hanya ada di cloud tidak dicadangkan (ada di OneDrive tetapi belum diunduh).'
        : `${n} berkas yang hanya ada di cloud tidak dicadangkan (ada di OneDrive tetapi belum diunduh).`,
    configuracion: 'Konfigurasi',
    descripcion:
      'Cadangan proyek Anda, basis data WolfCore Dev, dan pengaturan Anda di folder yang disinkronkan (OneDrive, Google Drive, Dropbox) atau penyimpanan yang kompatibel dengan S3. Cadangan tidak pernah berisi .env, kunci, atau node_modules.',
    sinConfigurar:
      'Belum ada cadangan yang diatur. Pilih tempat menyimpannya, apa yang disertakan, dan kapan dibuat.',
    configurar: 'Atur cadangan',
    estados: {
      ok: 'Terbaru',
      error: 'Yang terakhir gagal',
      sin: 'Belum diatur',
      curso: 'Mencadangkan…',
      nunca: 'Belum ada cadangan',
    },
    estado: 'Status',
    ultima: 'Cadangan terakhir',
    proxima: 'Cadangan berikutnya',
    nunca: 'Belum ada',
    soloManual: 'Hanya saat Anda memintanya',
    correcta: 'Berhasil',
    fallida: (motivo: string) => `Gagal: ${motivo}`,
    hacerAhora: 'Cadangkan sekarang',
    copiando: 'Membuat cadangan…',
    hecha: (n: number) => `Cadangan disimpan. ${n} cadangan disimpan.`,
    omitidos: (n: number) =>
      `${n} item tidak disertakan (misalnya, basis data yang layanannya berhenti).`,
    destino: 'Tujuan',
    incluir: 'Yang disertakan',
    cuando: 'Kapan',
    cifrado: 'Enkripsi',
    cambiar: 'Ubah',
    probar: 'Uji koneksi',
    probarOk: 'Koneksi baik: tujuan dapat ditulisi.',
    servicios: {
      onedrive: 'OneDrive',
      'google-drive': 'Google Drive',
      mega: 'MEGA',
      pcloud: 'pCloud',
      box: 'Box',
      dropbox: 'Dropbox',
      otra: 'Folder lain',
      s3: 'Kompatibel S3',
    },
    opciones: {
      proyectos: 'Proyek',
      git: 'Folder .git setiap proyek',
      bases: 'Basis data WolfCore Dev',
      config: 'Pengaturan WolfCore Dev',
    },
    ayudas: {
      proyectos: 'Tanpa node_modules dan vendor. Tidak pernah .env atau berkas kunci.',
      git: 'Riwayat Git setiap proyek (memakan lebih banyak ruang).',
      bases:
        'Dump dari instans WolfCore Dev yang berjalan. MySQL atau PostgreSQL milik program lain tidak pernah disentuh.',
      config: 'Situs, versi, dan pengaturan, tanpa kunci atau rahasia.',
    },
    nadaIncluido: 'Tidak ada yang dipilih',
    frecuencias: { manual: 'Manual', diaria: 'Setiap hari', semanal: 'Setiap minggu' },
    frecuencia: 'Frekuensi',
    hora: 'Jam',
    dia: 'Hari',
    dias: ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'],
    conservar: 'Cadangan yang disimpan',
    conservarAyuda: 'Yang tertua dari komputer ini dihapus otomatis (1 sampai 100).',
    resumenCuando: (frecuencia: string, hora: string, conservar: number) =>
      `${frecuencia} pukul ${hora} · ${conservar} disimpan`,
    resumenManual: (conservar: number) => `Manual · ${conservar} disimpan`,
    programaAyuda:
      'Cadangan dibuat saat WolfCore Dev terbuka; jika saat itu tertutup, cadangan dibuat ketika dibuka.',
    cifrar: 'Enkripsi dengan kata sandi',
    cifrarAyuda:
      'AES-256-GCM dengan kunci yang diturunkan dari kata sandi Anda. Tanpa kata sandi tidak ada yang bisa dipulihkan: simpan di tempat aman.',
    sinCifrar: 'Tidak dienkripsi',
    cifradaRecordada: 'Dienkripsi · kata sandi diingat di komputer ini',
    cifradaSinRecordar: 'Dienkripsi · kata sandi diminta setiap mencadangkan',
    contrasena: 'Kata sandi',
    contrasenaRepetir: 'Ulangi kata sandi',
    recordar: 'Ingat di komputer ini (dienkripsi oleh sistem)',
    recordarAyuda: 'Cadangan terjadwal hanya bisa berjalan dengan kata sandi yang diingat.',
    contrasenaGuardada: 'Kata sandi diingat ✓',
    olvidar: 'Lupakan',
    problemaCorta: (n: number) => `Kata sandi harus terdiri dari minimal ${n} karakter.`,
    problemaDistinta: 'Kedua kata sandi tidak cocok.',
    pedirTitulo: 'Kata sandi cadangan',
    pedirTexto: 'Ketik kata sandi yang mengenkripsi cadangan. Hanya dipakai kali ini.',
    continuar: 'Lanjutkan',
    lista: 'Cadangan tersimpan',
    listaVacia: 'Belum ada cadangan di tujuan ini.',
    actualizar: 'Muat ulang',
    alcances: { completa: 'Lengkap', proyecto: 'Proyek', base: 'Basis data' },
    cifradaEtiqueta: 'Dienkripsi',
    deOtroEquipo: 'Dari komputer lain',
    restaurar: 'Pulihkan…',
    asistente: {
      titulo: 'Atur cadangan',
      pasos: ['Tujuan', 'Yang disertakan', 'Waktu dan enkripsi'],
      atras: 'Kembali',
      siguiente: 'Berikutnya',
      guardar: 'Simpan',
      destinoAyuda:
        'WolfCore Dev menulis satu berkas per cadangan ke tujuan; di folder yang disinkronkan, aplikasi cloud mengunggahnya.',
      detectadas: 'Folder tersinkron di komputer ini',
      otraCarpeta: 'Folder lain…',
      carpetaElegida: 'Folder terpilih',
      s3: 'Penyimpanan kompatibel S3',
      s3Ayuda: 'AWS S3, Cloudflare R2, Backblaze B2, Wasabi, MinIO… Hanya HTTPS.',
      endpoint: 'Endpoint',
      region: 'Wilayah',
      bucket: 'Bucket',
      prefijo: 'Awalan (opsional)',
      estiloRuta: 'Alamat gaya jalur',
      estiloRutaAyuda:
        'Biarkan aktif untuk MinIO dan sebagian besar layanan kompatibel; matikan jika penyedia Anda meminta bucket.domain.',
      clave: 'Kunci akses',
      secreta: 'Kunci rahasia',
      guardada: 'Tersimpan ✓',
      clavesAyuda: 'Disimpan terenkripsi oleh sistem dan tidak pernah ditampilkan lagi.',
      ...r21Id.nube.asistente,
      elegirDestino: 'Pilih tujuan untuk melanjutkan.',
      faltanClaves: 'Ketik kunci akses dan kunci rahasia.',
      incluirAyuda:
        'Tidak pernah disertakan: .env, kunci privat, kredensial alat, node_modules, dan vendor.',
      guardado: 'Cadangan sudah diatur.',
    },
    restaurarTitulo: (fecha: string) => `Pulihkan cadangan dari ${fecha}`,
    abrir: 'Buka cadangan',
    abriendo: 'Mengunduh dan memverifikasi cadangan…',
    contrasenaCopia: 'Cadangan ini dienkripsi: ketik kata sandinya.',
    verificada: 'Cadangan terverifikasi: setiap berkas cocok dengan sidik jari SHA-256-nya.',
    proyectos: 'Proyek',
    archivos: (n: number, tamano: string) => `${n} berkas · ${tamano}`,
    bases: 'Basis data',
    baseReemplaza: 'Sudah ada: akan diganti (snapshot disimpan lebih dulu).',
    baseNueva: 'Dibuat di instans WolfCore Dev-nya.',
    baseApagada: 'Jalankan instans WolfCore Dev-nya untuk memulihkan.',
    config: 'Pengaturan WolfCore Dev',
    configAyuda:
      'Disimpan sebagai profil .wolfperfil: impor dari Profil untuk melihat apa yang berubah sebelum menerapkannya.',
    carpeta: 'Folder tujuan pemulihan',
    elegirCarpeta: 'Pilih folder…',
    sinCarpeta: 'Belum ada folder dipilih',
    carpetaAyuda: 'Setiap proyek masuk ke subfolder baru: tidak ada yang ditimpa.',
    nadaElegido: 'Pilih apa yang akan dipulihkan.',
    confirmarTitulo: 'Pulihkan sekarang?',
    confirmarProyectos: (n: number) => `${n} proyek akan masuk ke folder baru.`,
    confirmarBases: (n: number) =>
      `${n} basis data dipulihkan di instans WolfCore Dev-nya; yang sudah ada disimpan snapshot-nya lebih dulu.`,
    confirmarConfig: 'Pengaturan disimpan sebagai profil untuk diimpor nanti.',
    confirmar: 'Pulihkan',
    restaurado: 'Pemulihan selesai.',
    restauradoProyecto: (nombre: string, carpeta: string) => `${nombre} → ${carpeta}`,
    restauradoBase: (base: string) => `Basis data ${base} dipulihkan.`,
    restauradoConfig: (archivo: string) => `Profil pengaturan: ${archivo}`,
    inicio: {
      ok: (hace: string) => `Cadangan: terakhir ${hace}`,
      error: (hace: string) => `Cadangan: yang terakhir gagal (${hace})`,
      nunca: 'Cadangan: belum ada',
      curso: 'Cadangan: sedang mencadangkan…',
      sin: 'Cadangan belum diatur',
    },
    menuProyecto: 'Cadangkan ke cloud sekarang',
    menuSinConfigurar: 'Atur cadangan di Pengaturan terlebih dahulu.',
    menuHecha: (nombre: string) => `Cadangan ${nombre} disimpan di cloud.`,
    respaldarNube: 'Simpan juga ke cloud',
    respaldarNubeAyuda: (destino: string) => `Selain itu, cadangan basis data ini di: ${destino}`,
    respaldarNubeHecha: 'Cadangan cloud disimpan.',
    respaldarNubeFallo: 'Cadangan lokal selesai, tetapi cadangan cloud gagal.',
  },
  respaldoNube: {
    titulo: 'Cadangan terenkripsi di cloud',
    descripcion:
      'WolfCore Dev menyimpan berkas terenkripsi di folder yang disinkronkan oleh Google Drive, OneDrive, atau Dropbox. Aplikasi ini tidak masuk ke layanan cloud mana pun dan tidak menyimpan frasa sandi Anda: tanpa frasa itu, tidak ada yang bisa membuka cadangan.',
    aviso: 'Simpan frasa sandi di tempat yang aman. Jika hilang, cadangan tidak dapat dipulihkan.',
    carpeta: 'Folder yang disinkronkan',
    sinCarpeta: 'Anda belum memilih folder.',
    elegir: 'Pilih folder…',
    sugeridas: 'Folder yang terdeteksi',
    copias: 'Jumlah salinan yang disimpan',
    incluirBases: 'Sertakan basis data',
    incluirCa: 'Sertakan CA dan sertifikat',
    frase: 'Frasa sandi enkripsi',
    fraseRepetida: 'Ulangi frasa sandi',
    problemas: {
      frase_corta: (min: number) => `Frasa sandi minimal ${min} karakter.`,
      distinta: 'Kedua frasa sandi tidak cocok.',
    },
    respaldar: 'Cadangkan sekarang',
    hecho: (copias: number) => `Cadangan disimpan dan diverifikasi. Salinan di folder: ${copias}.`,
    listaTitulo: 'Cadangan di folder',
    vacia: 'Tidak ada cadangan di folder ini.',
    verificar: 'Verifikasi',
    restaurar: 'Pulihkan…',
    verificado: 'Cadangan dapat dibuka dengan frasa sandi itu dan masih utuh.',
    pideFrase: 'Ketik frasa sandi untuk memverifikasi atau memulihkan.',
  },
  nav: {
    ayuda: 'Bantuan',
    confianza: 'Sertifikat',
  },
  barra: {
    contraerBuscador: 'Ciutkan pencarian menjadi kaca pembesar',
    expandirBuscador: 'Tampilkan pencarian penuh',
    plegarMenu: 'Ciutkan menu',
    desplegarMenu: 'Bentangkan menu',
    memoriaAyuda: 'Pilih seberapa banyak: ringan, sedang, atau dalam',
    discoEtiqueta: 'Bebaskan ruang disk',
    discoAyuda:
      'Mencari berkas sementara dan cache yang dapat dihapus, lalu menampilkan daftarnya sebelum menghapus apa pun',
    atras: 'Kembali (Alt+←)',
    adelante: 'Maju (Alt+→)',
    volverA: (pantalla: string) => `Kembali ke ${pantalla}`,
  },
  ayuda: {
    descripcion:
      'Manual WolfCore Dev, dengan pencarian. Tekan F1 di layar mana pun untuk membuka babnya.',
    buscar: 'Cari di manual… (mis. “ganti port”, “buat database”)',
    capitulos: 'Bab',
    resultados: (n: number) => `${n} hasil`,
    sinResultados: (q: string) =>
      `“${q}” tidak ditemukan di manual. Coba kata lain atau tanyakan kepada Zen-Pas.`,
    preguntarLobo: 'Tanya Zen-Pas',
    soloEspanol: 'Untuk saat ini, manual hanya tersedia dalam bahasa Spanyol.',
    exportar: {
      boton: 'Ekspor',
      capituloPdf: 'Bab ini sebagai PDF',
      capituloWord: 'Bab ini sebagai Word (.docx)',
      completoPdf: 'Manual lengkap sebagai PDF',
      completoWord: 'Manual lengkap sebagai Word (.docx)',
      preparando: 'Menyiapkan dokumen…',
      hecho: 'Dokumen disimpan',
    },
    masEnManual: 'Selengkapnya di manual →',
    capituloNoExiste: 'Bab itu tidak ada. Pilih salah satu dari daftar.',
    grupoManual: 'Manual',
  },
  depuracion: {
    elegirPhp: (dominio: string) => `Pilih PHP untuk ${dominio} →`,
  },
  selectorModelo: {
    vision: 'visual',
    grupoCombos: 'Kombo (beberapa penyedia dengan cadangan)',
    comboEtiqueta: 'Kombo',
    etiqueta: 'Model',
    automatico: 'Otomatis (model lokal pertama yang tersedia)',
    grupoLocal: 'Di komputer ini',
    grupoNube: 'Cloud (pertanyaan keluar dari komputer)',
    nubeEtiqueta: 'Cloud',
    local: 'lokal',
    nube: 'cloud',
    usando: 'Memakai: {modelo} ({donde})',
    ollamaApagado: 'Ollama tidak menyala.',
    encender: 'Nyalakan? (AI › Lokal)',
    sinModelos: 'Tidak ada model lokal yang terpasang.',
    instalar: 'Pasang satu? (AI › Lokal)',
    buscar: 'Cari lagi',
  },
  acercaDe: {
    queEs:
      'WolfCore Dev mengelola lingkungan pengembangan lokal Anda di Windows: layanan, situs .test dengan HTTPS, basis data, terowongan, alat, dan AI, semuanya dalam satu aplikasi.',
    licenciaPrograma: 'WolfCore Dev didistribusikan dengan lisensi MIT.',
    notasTitulo: (v: string) => `Yang baru di versi ${v}`,
    sinNotas: 'Versi ini tidak punya catatan.',
    anteriores: 'Versi sebelumnya',
    creditosTitulo: 'Kredit dan lisensi pihak ketiga',
    creditosTexto:
      'WolfCore Dev dibangun di atas perangkat lunak bebas. Daftar ini dibuat dari dependensi produksi yang disertakan dalam aplikasi, lengkap dengan lisensinya.',
    verLicencias: (n: number) => `Tampilkan ${n} dependensi`,
    ocultarLicencias: 'Sembunyikan daftar',
    buscarLicencia: 'Cari dependensi…',
    sinCoincidencias: 'Tidak ada yang cocok.',
    abrirManual: 'Buka manual',
    abrirRepositorio: 'Repositori dan rilis',
  },
  plantillas: {
    renombrar: {
      titulo: 'Ganti nama templat',
      hecha: (nombre: string) => `Templat diganti namanya menjadi “${nombre}”.`,
      error: 'Tidak dapat mengganti nama templat',
    },
    carpeta: {
      titulo: 'Templat dari folder',
      intro:
        'Pilih folder proyek: salinan berkasnya disimpan sebagai templat untuk memulai proyek baru. .env, vendor, node_modules, .git, kunci, dan berkas yang tampak berisi rahasia tidak pernah disertakan.',
      elegir: 'Pilih folder',
      cambiar: 'Ganti folder',
      sinElegir: 'Anda belum memilih folder.',
    },
    lista: {
      desdeCarpeta: 'Buat dari folder',
      editarEtiqueta: (nombre: string) => `Ganti nama templat ${nombre}`,
    },
  },
  capacidadesModelo: {
    aria: 'Kemampuan model',
    detalle: 'Keluarga, ukuran, kuantisasi, dan konteks menurut Ollama',
    segunOllama: 'Menurut Ollama.',
    estimada: 'Diperkirakan dari nama model: Ollama tidak mengonfirmasinya.',
    contexto: (n: string) => `konteks ${n}`,
    ayuda: (nombre: string, descripcion: string, origen: string) =>
      `${nombre}: ${descripcion}. ${origen}`,
    nombres: {
      vision: 'Visi',
      audio: 'Audio',
      herramientas: 'Alat',
      codigo: 'Kode',
      razonamiento: 'Penalaran',
      embeddings: 'Embedding',
      contextoLargo: 'Konteks panjang',
    },
    descripciones: {
      vision: 'memahami gambar',
      audio: 'memahami audio',
      herramientas: 'dapat memanggil alat (fungsi) aplikasi Anda',
      codigo: 'dibuat untuk pemrograman dan melengkapi kode',
      razonamiento: 'bernalar langkah demi langkah sebelum menjawab',
      embeddings: 'mengubah teks menjadi vektor untuk pencarian; bukan untuk mengobrol',
      contextoLargo: 'menerima teks panjang sekaligus',
    },
  },
  graficoUso: {
    titulo: (tokens: boolean) =>
      tokens ? 'Token per hari dan penyedia' : 'Perkiraan biaya per hari dan penyedia',
    metrica: 'Tampilkan',
    tokens: 'Token',
    coste: 'Biaya',
    unidadTokens: 'token',
    dias90: '90 hari',
    totalPeriodo: (tokens: string, coste: string) =>
      `Dalam periode ini: ${tokens} · perkiraan ${coste}`,
    otros: 'Lainnya',
    sinUso: 'Tidak ada permintaan pada hari ini',
    solicitudes: (n: number) => `${n} permintaan`,
    vacioTitulo: 'Tidak ada penggunaan pada periode ini',
    cargando: 'Memuat riwayat penggunaan…',
  },
  panelDisco: {
    limpiezaCompleta: 'Opsi pembersihan lainnya',
    buscando: 'Mencari yang bisa dibersihkan…',
    nada: 'Saat ini tidak ada yang aman untuk dibersihkan.',
    recientes:
      'File sementara yang berumur kurang dari 24 jam dan yang sedang dipakai tidak disentuh.',
    limpiarX: (x: string) => `Bersihkan ${x}`,
    todoEnUso:
      'Tidak ada yang dibebaskan: berkas sedang dipakai. Tutup program itu lalu coba lagi.',
    soloPapelera: 'Semuanya masuk ke Keranjang Sampah: ruang kembali setelah dikosongkan.',
    ahoraLibres: (x: string) => `Sekarang ${x} tersedia.`,
    usados: (u: string, t: string) => `${u} terpakai dari ${t}`,
  },
  nuevoProyecto: {
    campos: {
      nombreNormalizado: (nombre: string): string =>
        `Akan dibuat sebagai “${nombre}” (tanpa aksen, huruf kecil, dengan tanda hubung).`,
      irAVersiones: 'Buka Versi',
    },
    terminal: {
      abrir: 'Buka terminal di folder setelah selesai',
      cual: 'Terminal',
    },
    faltaRuntime: (n: string) => `${n} belum ada: instal dari Layanan sebelum membuat proyek.`,
    categorias: {
      frontend: 'Frontend',
      backend: 'Backend',
      estatico: 'Statis',
    },
    tipos: {
      php: { nombre: 'Halaman PHP', descripcion: 'index.php siap pakai, tanpa unduhan.' },
      node: {
        nombre: 'Node.js minimal',
        descripcion: 'Sebuah server.js tanpa paket yang perlu diunduh.',
      },
      rails: {
        nombre: 'Ruby on Rails',
        descripcion: 'Ruby · rails new',
      },
      dotnet: {
        nombre: '.NET',
        descripcion: '.NET · dotnet new web',
      },
      go: {
        nombre: 'Go',
        descripcion: 'Go · net/http',
      },
      rust: {
        nombre: 'Rust',
        descripcion: 'Rust · Axum 0.8',
      },
      flask: {
        nombre: 'Flask',
        descripcion: 'Python · pip install flask',
      },
      django: {
        nombre: 'Django',
        descripcion: 'Python · django-admin startproject',
      },
      nest: {
        nombre: 'NestJS',
        descripcion: 'Node · nest new',
      },
      express: {
        nombre: 'Express',
        descripcion: 'Node · Express 5',
      },
      nuxt: {
        nombre: 'Nuxt',
        descripcion: 'Node · nuxi init',
      },
      next: {
        nombre: 'Next.js',
        descripcion: 'Node · Next.js 16',
      },
      astro: {
        nombre: 'Astro',
        descripcion: 'Node · create-astro',
      },
      angular: {
        nombre: 'Angular',
        descripcion: 'Node · ng new',
      },
      svelte: {
        nombre: 'Svelte',
        descripcion: 'Node · sv create',
      },
      vue: {
        nombre: 'Vue',
        descripcion: 'Node · create-vue',
      },
      react: {
        nombre: 'React',
        descripcion: 'Node · create-vite',
      },
    },
  },
  chat: {
    pestana: 'Chat',
    lista: 'Percakapan',
    nueva: 'Percakapan baru',
    listaVacia: 'Belum ada percakapan. Tulis pesan pertama Anda.',
    sinTitulo: 'Percakapan tanpa judul',
    renombrar: 'Ubah nama',
    renombrarTitulo: 'Nama percakapan',
    borrar: 'Hapus',
    borrarTitulo: 'Hapus percakapan ini?',
    borrarTexto: '«{titulo}» akan dihapus dari komputer ini. Tindakan ini tidak dapat dibatalkan.',
    borrarTodo: 'Hapus semua',
    borrarTodoTitulo: 'Hapus seluruh riwayat Chat?',
    borrarTodoTexto:
      'Semua percakapan akan dihapus dari komputer ini. Tindakan ini tidak dapat dibatalkan.',
    cancelar: 'Batal',
    cerrar: 'Tutup',
    exportar: 'Ekspor ke .md',
    exportado: 'Percakapan diekspor.',
    exportadoEl: 'Diekspor dari WolfCore Dev pada',
    con: 'dengan',
    usted: 'Anda',
    modelo: 'Model',
    sinAcceso:
      'Chat ini tidak dapat melihat program, proyek, atau berkas Anda: hanya yang Anda ketik, tempel, atau lampirkan di sini. Chat dapat membuat berkas dan dokumen, serta menyiapkan pengingat atau catatan yang Anda konfirmasi.',
    vacioTitulo: 'Bicarakan apa saja',
    vacioTexto:
      'Pilih model di atas dan tulis pesan Anda. Anda dapat menempel teks atau melampirkan dokumen (PDF, Word, Excel, teks, atau kode) dan, dengan model visual, gambar.',
    sug1: 'Jelaskan sebuah konsep dengan contoh sederhana',
    sug2: 'Bantu saya menulis email formal',
    sug3: 'Tinjau dan perbaiki teks ini:',
    sug4: 'Beri saya ide untuk proyek kecil',
    escribir: 'Tulis pesan Anda…',
    enviar: 'Kirim',
    detener: 'Hentikan',
    reintentar: 'Coba lagi',
    copiar: 'Salin',
    copiado: 'Disalin',
    copiarCodigo: 'Salin kode',
    codigo: 'kode',
    atajo: 'Enter mengirim · Shift+Enter baris baru',
    pensando: 'Berpikir…',
    razonamiento: 'Penalaran model',
    incompleta: 'Balasan berhenti sebelum selesai.',
    cortada: 'Balasan terpotong karena batas panjang dari penyedia.',
    respondioRespaldo: 'Cadangan kombo yang membalas.',
    enEsteEquipo: 'Di komputer ini',
    saleDelEquipo: 'Cloud: teks keluar dari komputer',
    adjuntar: 'Lampirkan gambar',
    sinVision:
      'Model ini tidak mendukung gambar. Pilih model berlabel «visual» untuk melampirkannya.',
    imagenTipo: 'Hanya gambar PNG, JPEG, WebP, atau GIF yang diterima.',
    imagenTamano: 'Gambar lebih besar dari {mb} MB.',
    imagenMaximo: 'Maksimal {n} gambar per pesan.',
    imagenesMax: 'Hingga {n} gambar masing-masing {mb} (PNG, JPEG, WebP, atau GIF).',
    imagenesEnviadas: 'Gambar terkirim: {n} (tidak disimpan di riwayat).',
    quitarImagen: 'Hapus gambar',
    secretosTitulo: 'Pesan Anda tampaknya berisi kunci atau rahasia',
    secretosTexto:
      'Yang keluar dari komputer Anda tidak dapat ditarik kembali. Anda dapat menghapusnya dari pesan sebelum dikirim, atau mengirimnya apa adanya dengan sadar.',
    secretosNota:
      'Bisa jadi salah deteksi (misalnya pengenal yang panjang). Riwayat tidak pernah menyimpan kunci: kunci disamarkan saat disimpan.',
    secretoClave: 'Kunci atau token',
    secretoRotulado: 'Kata sandi atau nilai rahasia',
    secretoPrivada: 'Kunci privat',
    secretoOpaca: 'String panjang mencurigakan',
    secretoLargo: '{n} karakter',
    quitarYEnviar: 'Hapus dan kirim',
    enviarAsi: 'Kirim apa adanya',
    nubeTitulo: 'Pesan ini akan keluar dari komputer Anda',
    nubeTexto:
      'Apa yang Anda tulis di chat ini (dan gambarnya) akan dikirim melalui internet ke {proveedores}. Penyedia dapat menyimpannya dan penggunaannya bisa dikenai biaya sesuai paket Anda. Jika tidak mau, pilih model lokal.',
    nubeNota:
      'Hanya ditanyakan satu kali per penyedia. Anda dapat mencabut persetujuan kapan saja.',
    nubeAceptar: 'Saya mengerti, lanjutkan',
    nubeRevocar: 'Cabut persetujuan cloud',
  },
  grabadora: {
    vista: {
      titulo: 'Perekaman selesai',
      recuperada: 'Rekaman ini sisa dari sesi sebelumnya yang ditutup sebelum selesai.',
      topeDuracion: 'Berhenti di batas durasi.',
      topeTamano: 'Berhenti di batas ukuran.',
      cortadaPorError: 'Terhenti karena kesalahan; yang sudah terekam dipertahankan.',
      reproductor: 'Pemutar rekaman',
      sinVideo: 'Video tidak dapat dimuat.',
      duracion: 'Durasi',
      tamano: 'Ukuran',
      formato: 'Format',
      guardadaEn: 'Disimpan di',
      rutaCopiada: 'Jalur disalin.',
      errorAccion:
        'Tidak dapat diselesaikan. Jika sedang menyimpan, pilih nama atau folder lain dan periksa ruang kosong.',
      confirmarDescartar: 'Buang rekaman? Rekaman dihapus dan tidak dapat dipulihkan.',
      descartarSi: 'Ya, buang',
      no: 'Tidak',
      guardar: 'Simpan sebagai…',
      copiarRuta: 'Salin jalur',
      abrirCarpeta: 'Buka folder',
      descartar: 'Buang',
      cerrar: 'Tutup',
      formatoNota:
        'WebM terbuka di peramban dan di VLC. Konversi ke MP4 memerlukan ffmpeg, yang belum ada di katalog WolfCore Dev.',
    },
    titulo: 'Perekaman layar',
    empiezaEn: 'Mulai dalam',
    enPausa: 'Dijeda',
    grabando: 'Merekam',
    guardando: 'Menyimpan…',
    preparando: 'Menyiapkan…',
    pausar: 'Jeda',
    reanudar: 'Lanjutkan',
    detener: 'Berhenti',
    cancelar: 'Batal',
    atajo: 'Pintasan untuk berhenti',
    atajoOcupado: 'Pintasan dipakai program lain: gunakan Berhenti',
    cercaDuracion: 'Dekat batas durasi',
    cercaTamano: 'Dekat batas ukuran',
    audioSistema: 'Audio sistem',
    microfono: 'Mikrofon',
    pantalla: 'Layar',
    ventana: 'Jendela',
    area: 'Area',
  },
  iaUso: {
    titulo: 'Riwayat penggunaan AI',
    descripcion:
      'Setiap permintaan yang dikirim WolfCore Dev ke sebuah model: Zen-Pas, Obrolan, Telegram, uji coba, dan pesan commit.',
    privacidad:
      'Hanya disimpan di komputer ini dan tidak pernah berisi teks pertanyaan atau jawaban Anda, maupun kunci. Tidak ada yang keluar dari sini.',
    periodo: 'Periode',
    dias7: '7 hari',
    dias30: '30 hari',
    origen: 'Asal',
    origenTodos: 'Semua asal',
    origenZenpas: 'Zen-Pas',
    origenChat: 'Obrolan',
    origenTelegram: 'Telegram',
    origenCombo: 'Uji kombo',
    origenPrueba: 'Uji penyedia',
    origenCommit: 'Pesan commit',
    actualizar: 'Segarkan',
    exportar: 'Ekspor CSV',
    borrar: 'Hapus riwayat',
    solicitudes: 'Permintaan',
    conError: 'Dengan galat: {n}',
    tokens: 'Token',
    tokensEntrada: 'Masuk',
    tokensSalida: 'Keluar',
    tokensEstimados: 'Perkiraan (≈ 4 karakter per token) pada {n} permintaan',
    coste: 'Biaya',
    costeEstimado: 'perkiraan',
    sinPrecioN: 'Tidak ada di tabel harga: {n} (tidak dihitung)',
    duracion: 'Durasi rata-rata',
    vacio: 'Belum ada permintaan pada periode ini.',
    graficaTitulo: 'Token per hari',
    graficaAria: 'Grafik token masuk dan keluar per hari',
    graficaDia: '{dia}: {solicitudes} permintaan, {entrada} masuk dan {salida} keluar',
    tablaTitulo: 'Menurut penyedia dan model',
    colProveedor: 'Penyedia',
    colModelo: 'Model',
    colSolicitudes: 'Permintaan',
    colErrores: 'Galat',
    colEntrada: 'Masuk',
    colSalida: 'Keluar',
    colCoste: 'Perkiraan biaya',
    local: 'lokal',
    sinPrecio: 'tanpa harga',
    notaPrecios:
      'Biaya adalah perkiraan dengan tabel harga yang tertanam di aplikasi (tanggal: {fecha}), dalam dolar AS per juta token. Harga bisa berubah dan akun Anda mungkin punya tarif lain: ini bukan tagihan. Model lokal berbiaya 0.',
    retencion: 'Disimpan {dias} hari; yang lebih lama dihapus otomatis.',
    borrarTitulo: 'Hapus riwayat penggunaan AI?',
    borrarTexto: 'Semua permintaan yang tersimpan dihapus. Tidak dapat dibatalkan.',
    borrarConfirmar: 'Hapus riwayat',
    borrado: 'Riwayat dihapus',
    exportado: 'File CSV disimpan',
    errorLeer: 'Riwayat penggunaan AI tidak dapat dibaca',
  },
  contenedores: {
    errorDetectar: 'Tidak dapat memeriksa Docker atau Podman',
    compose: {
      avisoMontajeFuera:
        'Berkas ini memasang folder komputer Anda yang berada di luar folder proyek: kontainer dapat membaca dan mengubah berkas tersebut.',
      avisoCapAdd:
        'Berkas ini menambahkan kemampuan sistem (cap_add): kontainer akan memiliki izin tambahan atas komputer Anda.',
      avisoDispositivos: 'Berkas ini memberi akses ke perangkat komputer Anda (devices).',
      avisoSecurityOpt:
        'Berkas ini mematikan perlindungan kontainer (security_opt: unconfined, AppArmor, atau seccomp).',
      avisoIpcHost: 'Berkas ini berbagi memori antarproses komputer Anda (ipc: host).',
      avisoUsernsHost:
        'Berkas ini memakai pengguna komputer Anda (userns_mode: host): kontainer tidak terisolasi dari mereka.',
      avisoBuildSsh: 'Proses build memakai agen SSH Anda (build.ssh): kunci Anda bisa dipakai.',
      avisoBuildFuera:
        'Proses build memakai berkas dari luar folder proyek (build.context atau konteks tambahan).',
      avisoArchivoFuera:
        'Berkas ini membaca env_file, rahasia, atau konfigurasi yang berada di luar folder proyek.',
      bloqueadoProveedor:
        'Berkas ini mendeklarasikan provider: Compose akan menjalankan program dari folder proyek di komputer Anda. Demi keamanan, proyek tidak dapat dijalankan atau dihentikan dari sini.',
      explicacion:
        'Docker Compose menjalankan beberapa kontainer sekaligus dari berkas compose.yaml atau docker-compose.yml di folder proyek. «Turunkan» menghentikan dan menghapus kontainer tersebut, tetapi tidak pernah menghapus volume (datanya).',
      vacioTitulo: 'Tidak ada proyek yang memakai Compose',
      vacioTexto:
        'Proyek WolfCore Dev yang memiliki berkas compose.yaml atau docker-compose.yml di foldernya muncul di sini.',
      servicios: 'Layanan',
      estadoCorriendo: 'Berjalan',
      estadoDetenido: 'Dihentikan',
      estadoSinCrear: 'Belum dibuat',
      resumen: (en: number, total: number) => `${en} dari ${total} berjalan`,
      levantar: 'Jalankan',
      bajar: 'Turunkan',
      registros: 'Log',
      archivo: (a: string) => `Berkas: ${a}`,
      sinCompose: (m: string) =>
        `${m} tidak memiliki Compose. Pasang plugin Compose milik engine (Docker Desktop sudah menyertakannya).`,
      errorArchivo: 'Compose tidak dapat membaca berkas:',
      confirmarLevantarTitulo: 'Jalankan proyek?',
      confirmarLevantar: (n: string, a: string) =>
        `«docker compose up -d» akan dijalankan dengan berkas ${a} milik proyek «${n}». Perintah ini melakukan apa pun yang tertulis di berkas itu: dapat mengunduh image dari Internet dan membuat kontainer. Periksa berkas jika bukan Anda yang menulisnya.`,
      confirmarBajarTitulo: 'Turunkan proyek?',
      confirmarBajar: (n: string) =>
        `Kontainer proyek «${n}» akan dihentikan dan dihapus («docker compose down»). Volume dan image tidak dihapus: data tetap tersimpan.`,
      avisoSocket:
        'Berkas ini memasang socket Docker atau Podman: kontainer itu dapat mengendalikan semua kontainer lain.',
      avisoPrivilegiado:
        'Berkas ini meminta kontainer berhak istimewa (privileged): izinnya hampir sama dengan komputer Anda.',
      avisoRedHost:
        'Berkas ini memakai jaringan komputer Anda (network_mode: host): kontainer tidak terisolasi dari jaringan.',
      avisoPidHost:
        'Berkas ini berbagi proses komputer Anda (pid: host): kontainer dapat melihat proses lain.',
      hechoLevantar: (n: string) => `Proyek «${n}» dijalankan.`,
      hechoBajar: (n: string) => `Proyek «${n}» diturunkan.`,
    },
    volumenes: {
      aviso:
        'Volume menyimpan data kontainer (misalnya database). Di sini hanya ditampilkan: WolfCore Dev tidak pernah menghapusnya, agar Anda tidak kehilangan data tanpa sengaja.',
      vacio: 'Tidak ada volume.',
      columnaNombre: 'Nama',
      columnaDriver: 'Driver',
    },
    imagenes: {
      vacioTitulo: 'Tidak ada image',
      vacioTexto:
        'Image adalah templat tempat kontainer dibuat. Image muncul di sini saat Docker atau Podman mengunduh atau membuatnya.',
      columnaNombre: 'Nama',
      columnaEtiqueta: 'Tag',
      columnaTamano: 'Ukuran',
      columnaEstado: 'Pemakaian',
      enUso: 'Dipakai',
      sinUso: 'Tidak dipakai',
      sinNombre: '(tanpa nama)',
      quitar: 'Hapus',
      quitarEnUso: 'Sebuah kontainer memakainya: tidak dapat dihapus',
      confirmarTitulo: 'Hapus image?',
      confirmar: (n: string) =>
        `Image «${n}» akan dihapus dari komputer ini. Jika diperlukan lagi, image harus diunduh ulang. Kontainer dan volume tidak disentuh.`,
      hecho: (n: string) => `Image «${n}» dihapus.`,
    },
    queSon:
      'Kontainer adalah aplikasi terkemas yang berjalan terisolasi di komputer Anda (database, server uji…). Untuk memakainya diperlukan Docker atau Podman.',
    pestanaContenedores: 'Kontainer',
    pestanaImagenes: 'Image',
    pestanaVolumenes: 'Volume',
    pestanaCompose: 'Compose',
    abrir: 'Buka',
    abrirEn: (u: string) => `Buka ${u} di peramban`,
    columnaUso: 'CPU dan memori',
    usoCelda: (cpu: string, mem: string) => `CPU ${cpu} · ${mem}`,
    borrar: 'Hapus',
    borrarSoloDetenido: 'Hanya kontainer yang dihentikan yang dapat dihapus',
    confirmarBorrarTitulo: 'Hapus kontainer?',
    confirmarBorrar: (n: string) =>
      `Kontainer «${n}» akan dihapus. Volume (data tersimpan) tidak disentuh. Tindakan ini tidak dapat dibatalkan.`,
    hechoBorrado: (n: string) => `«${n}» dihapus.`,
    registroPausar: 'Jeda',
    registroSeguir: 'Ikuti',
    registroCopiar: 'Salin',
    registroCopiado: 'Log disalin.',
    registroPausado: (n: number) => `Dijeda: ${n} baris baru menunggu.`,
    registroTope: (n: number) => `Paling banyak ${n} baris terakhir ditampilkan.`,
  },
  multimedia: {
    pestana: 'Suara',
    adjuntar: 'Lampirkan gambar',
    sinVision: 'Model ini tidak menerima gambar: pilih model dengan penglihatan (label «visi»).',
    imagenesSinVision:
      'Model yang dipilih tidak menerima gambar: pilih model dengan penglihatan atau hapus gambarnya untuk bertanya.',
    imagenTipo: 'Berkas itu bukan gambar PNG, JPEG, WebP, atau GIF.',
    imagenTamano: 'Gambar lebih besar dari {mb} MB.',
    imagenMaximo: 'Hingga {n} gambar per pesan.',
    imagenPixeles: 'Gambar memiliki terlalu banyak piksel (lebih dari {mp} megapiksel).',
    quitarImagen: 'Hapus gambar',
    imagenAdjunta: 'Gambar terlampir',
    preguntaImagen: 'Apa yang ditunjukkan gambar ini dan apa artinya di WolfCore Dev?',
    dictar: 'Dikte dengan mikrofon',
    dictadoParar: 'Hentikan dan transkripsikan',
    dictadoCancelar: 'Batalkan dikte',
    grabando: 'Merekam',
    transcribiendo: 'Mentranskripsikan…',
    muyCorto: 'Rekaman terlalu pendek.',
    sinMicrofono:
      'Mikrofon tidak dapat digunakan. Periksa apakah sudah tersambung dan Windows mengizinkan aplikasi desktop memakainya.',
    configurarVoz: 'Atur di AI › Suara',
    motivos: {
      desactivado: 'Dikte suara dinonaktifkan di AI › Suara.',
      sinMotor:
        'Program transkripsi lokal belum ada: pasang di Alat › Suara ke teks atau pilih penyedia di AI › Suara.',
      sinModeloLocal: 'Model transkripsi belum ada: pasang di Alat › Suara ke teks.',
      sinProveedor: 'Pilih penyedia yang mentranskripsikan di AI › Suara.',
      proveedorSinAudio: 'Penyedia yang dipilih tidak menawarkan transkripsi audio.',
      sinModelo: 'Isi model transkripsi penyedia di AI › Suara.',
      sinClave: 'Penyedia yang dipilih belum punya kunci tersimpan: tambahkan di AI › Cloud.',
      nubeSinAceptar:
        'Setujui di AI › Suara bahwa audio keluar dari komputer Anda ke penyedia itu.',
      desconocido: 'Dikte suara tidak dapat diperiksa.',
    },
    leer: 'Bacakan',
    pausar: 'Jeda',
    seguir: 'Lanjutkan',
    parar: 'Hentikan',
    bloqueCodigo: 'Blok kode',
    /** Lo que se dice con la voz de un proveedor en lugar de una ruta o una clave. */
    marcadoresLectura: { ruta: 'sebuah jalur', clave: 'sebuah kunci' },
    ajustes: {
      titulo: 'Suara',
      intro:
        'Diktekan pertanyaan Anda ke Zen-Pas dan Chat, lalu dengarkan jawabannya. Audio tidak pernah disimpan.',
      dictadoTitulo: 'Dikte suara',
      dictadoIntro: 'Cara ucapan Anda ke mikrofon menjadi teks (juga pesan suara bot Telegram).',
      viaLocal: 'Di komputer ini',
      viaProveedor: 'Dengan penyedia',
      viaNinguna: 'Nonaktif',
      localExplica: 'whisper.cpp mentranskripsikan di komputer Anda: audio tidak keluar darinya.',
      faltaMotor:
        'Program transkripsi (whisper.cpp) belum ada. Program ini dipasang, dengan checksum resminya, di Alat › Suara ke teks.',
      faltaModelo: 'Model transkripsi belum ada. Pasang satu di Alat › Suara ke teks.',
      abrirVozATexto: 'Buka Suara ke teks',
      modeloLocal: 'Model',
      automatico: 'Otomatis (yang terbaik terpasang)',
      proveedorExplica:
        'Penyedia dari AI › Cloud yang mentranskripsikan audio (OpenAI, Groq, atau lain yang kompatibel). Jika alamatnya bukan di komputer ini, audio keluar darinya.',
      sinProveedores:
        'Tidak ada penyedia yang mentranskripsikan audio. Tambahkan penyedia OpenAI atau yang kompatibel (misalnya Groq) di AI › Cloud.',
      proveedor: 'Penyedia',
      modelo: 'Model transkripsi',
      modeloEjemplo: 'mis. whisper-1',
      nube: 'cloud',
      enEsteEquipo: 'di komputer ini',
      avisoNube:
        'Dengan {proveedor}, audio yang Anda diktekan dan pesan suara bot Telegram keluar dari komputer Anda ke layanan itu.',
      aceptoNube: 'Saya paham audio keluar dari komputer saya',
      coste:
        'Jika penyedia mengenakan biaya transkripsi, setiap dikte muncul di AI › Penggunaan sebagai «tanpa harga»: tabel aplikasi tidak punya harga per menit audio.',
      idioma: 'Bahasa dikte',
      idiomaApp: 'Bahasa aplikasi ({idioma})',
      idiomaAuto: 'Deteksi',
      listo: 'Siap mendikte dengan {quien}.',
      guardar: 'Simpan',
      guardado: 'Pengaturan suara disimpan',
      sinGuardar: 'Ada perubahan yang belum disimpan.',
      lecturaTitulo: 'Membacakan',
      lecturaIntroNatural:
        'Jawaban dibacakan dengan suara alami atau suara sistem, secara offline. Blok kode tidak dibacakan.',
      lecturaIntro:
        'Jawaban dibacakan dengan suara Windows, tanpa koneksi. Blok kode tidak dibacakan.',
      lecturaAuto: 'Bacakan jawaban secara otomatis (Zen-Pas dan Chat)',
      voz: 'Suara',
      vocesNaturales: 'Suara alami',
      vocesSistema: 'Suara sistem',
      descargarNaturales: 'Unduh suara alami',
      naturalesAyuda:
        'Suara alami dibuat di komputer ini dan terdengar jauh lebih baik daripada suara sistem. Jika belum ada yang terpasang, suara sistem dipakai.',
      vozAutomatica: 'Otomatis (bahasa aplikasi)',
      probar: 'Coba suara',
      muestra: 'Halo, saya Zen-Pas. Beginilah jawaban akan terdengar.',
      sinVoces:
        'Windows tidak punya suara untuk bahasa ini: suara bawaan akan digunakan. Anda bisa menambah suara di Pengaturan › Waktu & bahasa › Ucapan.',
      sinSintesis: 'Komputer ini tidak menyediakan sintesis suara.',
      comoTranscribe: 'Cara transkripsi',
      agregarProveedor: 'Tambah penyedia',
      guardarSinProveedor: 'Tambahkan penyedia agar dapat menyimpan.',
      guardarSinModelo: 'Tulis nama model agar dapat menyimpan.',
      guardarSinAviso:
        'Centang bahwa Anda memahami audio keluar dari komputer Anda agar dapat menyimpan.',
      agregarAyudaDictado:
        'OpenAI dan Groq mentranskripsi dengan Whisper: di “Tambah penyedia” pilih OpenAI, atau “Kompatibel” dengan templat Groq.',
      sinAudioEtiqueta: 'tidak mentranskripsi audio',
      sinAudioNota: 'Tidak mentranskripsi audio: {nombres}.',
      nubeLecturaTitulo: 'Suara dari penyedia (opsional)',
      modeloVoz: 'Model suara',
      modeloVozEjemplo: 'mis. gpt-4o-mini-tts',
      vozNube: 'Suara penyedia',
      vozNubeEjemplo: 'mis. alloy',
      sinVozEtiqueta: 'tanpa suara',
      sinVozNota: 'Tidak menyediakan suara: {nombres}.',
      avisoNubeLectura:
        'Dengan {proveedor}, teks jawaban yang dibacakan keluar dari komputer Anda menuju layanan itu: jawaban Zen-Pas dan Chat, juga saat ditulis oleh model lokal, termasuk teks yang diambil dari dokumen lampiran. Jalur dan apa pun yang tampak seperti kunci tidak dikirim.',
      aceptoNubeLectura: 'Saya mengerti bahwa teks keluar dari komputer saya',
      costeLectura:
        'Jika penyedia mengenakan biaya untuk suara, setiap pembacaan dicatat di AI › Penggunaan.',
      guardarVozNube: 'Simpan suara penyedia',
      quitarVozNube: 'Hapus suara penyedia',
      vozNubeGuardada: 'Suara penyedia disimpan',
      vozNubeQuitada: 'Suara penyedia dihapus: jawaban dibacakan di komputer ini.',
      vocesNube: 'Suara dari penyedia',
      listoLectura: 'Siap membaca dengan {quien}.',
      motivosLectura: {
        sinConfigurar: 'Tanpa suara penyedia: jawaban dibacakan di komputer ini.',
        sinProveedor: 'Penyedia yang dipilih sudah tidak ada.',
        proveedorSinVoz: 'Penyedia yang dipilih tidak menyediakan suara.',
        sinModelo: 'Isi model suara penyedia.',
        sinVoz: 'Isi suara penyedia.',
        sinClave: 'Penyedia yang dipilih tidak punya kunci tersimpan: tambahkan di AI › Cloud.',
        nubeSinAceptar: 'Setujui bahwa teks keluar dari komputer Anda menuju penyedia itu.',
      },
    },
  },
  panelDiagrama: {
    ayuda:
      'Seret latar untuk bergerak dan gunakan roda tetikus untuk memperbesar atau memperkecil. Klik sebuah tabel (atau cari) untuk menempatkannya di tengah, menyorot relasinya, dan melihat detailnya di kanan.',
    cerrar: 'Tutup panel',
    clavePrimaria: 'Kunci primer',
    claveForanea: (destino: string) => `Kunci asing ke ${destino}`,
    admiteNulo: 'boleh NULL',
    noNulo: 'NOT NULL',
    porDefecto: (valor: string) => `bawaan ${valor}`,
    referenciaA: 'Merujuk ke…',
    laReferencian: 'Dirujuk oleh…',
    ninguna: 'Tidak ada.',
    verEnEsquema: 'Lihat di Skema',
  },
  maquinaPodman: {
    sinMaquinaTitulo: 'Podman belum punya mesin',
    sinMaquina:
      'Di Windows, Podman menjalankan kontainer di dalam mesin virtual ringan (WSL 2). Komputer ini belum memilikinya; karena itu Podman tidak merespons.',
    avisoCrear:
      'Image resmi mesin Podman diunduh (sekitar 1 GB) lalu dibuat dengan WSL 2. Jika WSL belum terpasang, Podman akan mencoba memasangnya dan Windows mungkin meminta izin administrator atau mulai ulang.',
    crear: 'Buat dan nyalakan mesin Podman',
    confirmarCrearTitulo: 'Buat mesin Podman?',
    confirmarCrear:
      '“podman machine init --now” akan dijalankan dengan pengaturan bawaan Podman. Bisa memakan beberapa menit dan dapat dibatalkan.',
    apagadaTitulo: (nombre: string) => `Mesin Podman “${nombre}” mati`,
    apagada: 'Selama mati, Podman tidak dapat menampilkan atau menjalankan kontainer.',
    encender: 'Nyalakan mesin',
    encendida: 'Mesin menyala',
    apagar: 'Matikan mesin',
    confirmarApagarTitulo: 'Matikan mesin Podman?',
    confirmarApagar: (nombre: string) =>
      `Mesin “${nombre}” akan dimatikan beserta semua kontainer yang berjalan di dalamnya.`,
    encendidaSinRespuesta:
      'Mesin menyala, tetapi Podman belum merespons. Tunggu beberapa detik lalu klik “Segarkan”.',
    desconocidoTitulo: 'Status mesin Podman tidak dapat dibaca',
    desconocido: 'Podman tidak menjawab “podman machine list”. Periksa pemasangan lalu coba lagi.',
    reintentar: 'Coba lagi',
    cancelar: 'Batal',
    paciencia: 'Pertama kali mengunduh sekitar 1 GB: bisa memakan beberapa menit.',
    operacion: {
      crear: 'Membuat mesin Podman…',
      encender: 'Menyalakan mesin Podman…',
      apagar: 'Mematikan mesin Podman…',
    },
    hecho: {
      crear: 'Mesin Podman dibuat dan dinyalakan.',
      encender: 'Mesin Podman dinyalakan.',
      apagar: 'Mesin Podman dimatikan.',
    },
    cpus: (n: number) => `${n} CPU`,
    memoria: (gb: number) => `memori ${gb} GB`,
    disco: (gb: number) => `disk ${gb} GB`,
  },
  versionesAntiguas: {
    compilacion: {
      ts: 'TS',
      nts: 'NTS',
      ayuda: {
        ts: 'Thread Safe: untuk memuat PHP sebagai modul Apache. WolfCore Dev menjalankan PHP lewat FastCGI (php-cgi): jika ragu, pasang NTS. Keduanya berada di folder yang sama: memasang satu akan menggantikan yang lain.',
        nts: 'Non Thread Safe: build yang dipakai WolfCore Dev (FastCGI dengan php-cgi). Keduanya berada di folder yang sama: memasang satu akan menggantikan yang lain.',
      },
    },
    notas: {
      php74:
        'PHP 7.4 tidak lagi menerima patch keamanan sejak 28-11-2022. Memerlukan Visual C++ 2015–2022 64-bit (VC15) terpasang di Windows. Gunakan hanya untuk memelihara proyek lama di komputer ini.',
    },
    mostrar: 'Tampilkan versi lama',
    aviso:
      'Versi tanpa dukungan juga ditampilkan: versi ini tidak lagi menerima patch keamanan. Gunakan hanya untuk menguji atau memelihara proyek yang membutuhkannya, jangan pernah pada sesuatu yang terbuka.',
  },
  servidorWebSitio: {
    puertoOcupado: (nombre: string, pid: number, puerto: number) =>
      `Port ${puerto} dipakai oleh ${nombre} (PID ${pid}): Apache tidak dapat berjalan sampai port itu bebas.`,
    etiqueta: 'Server web',
    nginx: 'Nginx',
    apache: 'Apache',
    resumenNginx: 'Nginx',
    resumenApache: 'Apache (dengan .htaccess, di belakang Nginx)',
    mostrar: 'Atur',
    ocultar: 'Sembunyikan',
    elegir: 'Server web situs',
    explicacionNginx: 'Nginx menyajikan situs secara langsung: paling cepat dan disarankan.',
    explicacionApache:
      'Apache membaca berkas .htaccess proyek. Nginx tetap di depan: domain, HTTPS, subdomain, dan port tidak berubah. Apache hanya mendengarkan di komputer ini (127.0.0.1).',
    noInstalado:
      'Apache belum terpasang. Pasang di Layanan › Pasang (Apache Lounge, diverifikasi dengan hash SHA-256 resminya; memerlukan Visual C++ Redistributable dari Microsoft).',
    irAServicios: 'Buka Layanan',
    estadoApache: (version: string, puerto: number) => `Apache ${version} · 127.0.0.1:${puerto}`,
    encendido: 'berjalan',
    apagado: 'berhenti',
    verVista: 'Lihat konfigurasi Apache',
    ocultarVista: 'Sembunyikan konfigurasi',
    vistaAyuda: (ruta: string) =>
      `Ditulis ke ${ruta} hanya jika “httpd -t” menerimanya; yang sebelumnya disimpan sebagai salinan.`,
    copiar: 'Salin',
    copiado: 'Konfigurasi disalin',
    aplicar: 'Terapkan',
    confirmarTitulo: 'Ganti server web',
    confirmarApache: (dominio: string) =>
      `${dominio} akan disajikan oleh Apache dan berkas .htaccess-nya mulai berlaku. Jika Nginx berjalan, Apache juga akan dijalankan.`,
    confirmarNginx: (dominio: string) =>
      `${dominio} akan kembali disajikan hanya oleh Nginx dan berkas .htaccess-nya tidak berlaku lagi.`,
    confirmar: 'Ganti',
    cambiado: 'Server web diganti.',
    falloApache: 'Apache menolak konfigurasi',
    errorCargar: 'Tidak dapat membaca server web situs',
  },
  pruebasSitio: {
    scripts: 'Yang dijalankan (package.json)',
    codigoRepo: 'Kode dari repositori dijalankan: pengujian dan apa pun yang dimuatnya.',
    corepack: 'Pertama kali, corepack dapat mengunduh pengelola paket proyek.',
    noConfiado: p12Id.confianza.pruebas,
    etiqueta: 'Pengujian',
    sinEjecutar: 'Belum dijalankan',
    sinPruebas: 'Tidak ditemukan',
    enCurso: 'Menjalankan…',
    mostrar: 'Tampilkan',
    ocultar: 'Sembunyikan',
    ejecutor: 'Penjalan',
    ejecutores: {
      pest: 'Pest',
      artisan: 'Laravel (artisan test)',
      phpunit: 'PHPUnit',
      npm: 'npm',
      pnpm: 'pnpm',
      yarn: 'Yarn',
      pytest: 'pytest',
    },
    comando: 'Perintah',
    ayuda:
      'Dijalankan di folder proyek dengan PHP, Node, atau Python proyek. Tidak ada yang berjalan sampai Anda menekan tombol.',
    vacio:
      'Tidak ada pengujian. Yang dicari: Pest dan PHPUnit (vendor/bin), php artisan test, skrip “test” di package.json, dan pytest.',
    ejecutar: 'Jalankan pengujian',
    cancelar: 'Batal',
    salida: 'Keluaran pengujian',
    sinSalida: 'Belum ada keluaran.',
    enmascarado: 'Kata sandi dan token disembunyikan dalam keluaran.',
    pasadas: (n: number) => `${n} lulus`,
    fallidas: (n: number) => `${n} gagal`,
    duracion: (d: string) => `Durasi: ${d}`,
    ultimo: (fecha: string) => `Terakhir: ${fecha}`,
    estado: {
      ok: 'Lulus',
      fallo: 'Ada yang gagal',
      cancelada: 'Dibatalkan',
      error: 'Tidak dapat dijalankan',
    },
    errorCargar: 'Tidak dapat membaca status pengujian',
  },
  insigniaCalidad: {
    baja: 'Kualitas rendah',
    media: 'Kualitas sedang',
    alta: 'Kualitas tinggi',
  },
  vocesTts: {
    licencias: {
      'public-domain': 'Domain publik',
      'no-card': 'tidak ada kartu yang dipublikasikan',
      'see-card': 'lihat kartu suara',
      'all-rights-reserved': 'Seluruh hak dilindungi',
    },
    retirada: 'ditarik dari katalog',
    noComercial: 'hanya untuk penggunaan non-komersial',
    niveles: {
      natural: 'Alami',
      alta: 'Tinggi',
      media: 'Sedang',
      basica: 'Dasar',
    },
    generos: {
      f: 'Suara perempuan',
      m: 'Suara laki-laki',
    },
    licencia: 'Lisensi: {licencia}',
    kokoroTitulo: 'Suara Kokoro',
    masNatural: 'Paling alami',
    kokoroNombre: 'Paket suara Kokoro',
    kokoroDetalle: '{n} suara dalam {idiomas}. Satu unduhan untuk semuanya.',
    vocesIncluidas: 'Suara yang disertakan',
    piperTitulo: 'Suara Piper',
    piperAyuda:
      'Satu unduhan per suara. Label berwarna menunjukkan kualitas: hijau tinggi, oranye sedang, dan merah rendah.',
    filtroIdioma: 'Bahasa suara',
    todos: 'Semua bahasa',
  },
  exploradorIa: {
    nube: {
      gratis: 'Gratis',
      creditos: 'Dengan kredit',
      pago: 'Berbayar',
      urlBase: 'Alamat',
      modelo: 'Model',
      crearClave: 'Buat kunci',
      cuenta: 'Ganti ID_DE_CUENTA pada alamat dengan ID akun Cloudflare Anda.',
      verificado: (fecha: string) => `Alamat diperiksa di dokumentasi resminya pada ${fecha}.`,
      limites: {
        gemini:
          'Tingkat gratis di AI Studio, tanpa kartu, dengan batas per menit dan per hari yang berbeda tiap model.',
        groq: 'Paket gratis dengan batas per menit dan per hari untuk setiap model; lihat batas terbaru di konsol Anda.',
        openrouter:
          'Model gratis (“openrouter/free” memilihkan satu untuk Anda): 20 permintaan per menit dan 50 per hari (1000 per hari jika membeli minimal 10 kredit).',
        mistral:
          'API-nya tidak lagi bisa dipakai gratis: kunci hanya berfungsi dengan kredit prabayar atau paket Pro atau Team.',
        cerebras:
          'Kredit percobaan 5 USD yang kedaluwarsa setelah 30 hari; sebelumnya Anda harus menambahkan metode pembayaran terverifikasi.',
        huggingface:
          'Bayar sesuai pemakaian: akun gratis membeli kredit; akun PRO dan tim menyertakan 2 USD per bulan.',
        cloudflare:
          '10.000 neuron gratis per hari (diatur ulang pukul 00:00 UTC); beberapa model memerlukan metode pembayaran.',
        nvidia:
          'Akses gratis untuk uji coba dan prototipe dengan NVIDIA Developer Program; lihat batas terbaru di build.nvidia.com.',
      },
    },
    explorador: {
      equipo: 'Komputer Anda',
      libre: 'Kosong untuk model',
      discoModelos: 'Disk model',
      discoLibre: '{libre} kosong',
      queSignifica: 'Arti setiap label',
      significados: {
        conversar:
          'Model yang bisa diajak bicara: bertanya, menulis, meringkas, atau menerjemahkan.',
        codigo: 'Dilatih untuk memprogram: menulis, menjelaskan, dan memperbaiki kode.',
        vision: 'Selain teks, memahami gambar: foto, tangkapan layar, atau dokumen hasil pindai.',
        herramientas:
          'Dapat memanggil fungsi atau program (mencari, membaca berkas…); agen membutuhkannya.',
        razonamiento:
          'Berpikir selangkah demi selangkah sebelum menjawab: lebih lambat, tetapi lebih tepat untuk masalah sulit.',
        embeddings:
          'Tidak mengobrol: mengubah teks menjadi angka untuk pencarian berdasarkan makna (pencarian semantik, RAG).',
      },
      recomendados: 'Disarankan untuk komputer Anda',
      recomendadosAyuda:
        'Muat dengan leluasa di memori komputer Anda, sehingga berjalan lancar. Satu dari tiap jenis.',
      campoOllama: 'Nama model',
      placeholderOllama: 'Ketik nama, misalnya llama3.2:3b',
      campoLmStudio: 'Cari di Hugging Face',
      placeholderLmStudio: 'Misalnya qwen3 atau gemma',
      autores: 'Penulis (dipisahkan koma)',
      ordenar: 'Urutkan menurut',
      orden: {
        popularidad: 'Popularitas',
        tamano: 'Ukuran',
      },
      filtrar: 'Saring model',
      filtros: {
        conversar: 'Untuk mengobrol',
        codigo: 'Kode',
        vision: 'Penglihatan',
        herramientas: 'Alat',
        razonamiento: 'Penalaran',
        embeddings: 'Embeddings',
        cabe: 'Muat di komputer saya',
      },
      veredicto: {
        fluido: 'Berjalan lancar',
        lento: 'Berjalan, tetapi lambat',
        no: 'Tidak disarankan',
        desconocido: 'Tanpa data',
      },
      descripcionOriginal: 'Deskripsi asli (Inggris)',
      tamanos: (n: number) => `${n} ukuran`,
      sinTamano: 'Ukuran tidak diketahui',
      aprox: '≈',
      cuantizacion: 'Kuantisasi',
      descargar: 'Unduh',
      confirmarGrande: (tam: string) => `Ukurannya ${tam}: unduh?`,
      confirmarDisco: (tam: string, libre: string) =>
        `Ukurannya ${tam} dan hanya tersisa ${libre} kosong: unduh?`,
      mostrando: (n: number, total: number) => `Menampilkan ${n} dari ${total}`,
      sinResultadosTitulo: 'Tidak ada hasil',
      sinResultados: 'Tidak ada model yang cocok dengan filter.',
      mostrarMas: 'Tampilkan lebih banyak',
      cargando: 'Menyiapkan katalog…',
      errorBusqueda: 'Tidak dapat mencari di Hugging Face. Periksa koneksi lalu coba lagi.',
      reintentar: 'Coba lagi',
      catalogoIncluido: (fecha: string, dias: number) =>
        `Katalog bawaan aplikasi, diambil pada ${fecha} (${dias} hari lalu).`,
      catalogoActualizado: (fecha: string, dias: number) =>
        `Katalog diperbarui pada ${fecha} (${dias} hari lalu).`,
      actualizarCatalogo: 'Perbarui katalog',
      catalogoListo: 'Katalog diperbarui.',
      catalogoFallo: 'Katalog tidak dapat diperbarui.',
      archivoDescartado: 'Katalog tersimpan tidak valid dan dibuang.',
    },
  },
  sugerenciasIa: {
    titulo: 'Saran',
    capacidades: 'Kemampuan',
    categorias: {
      general: 'Untuk mengobrol',
      codigo: 'Untuk pemrograman',
      vision: 'Memahami gambar',
      razonamiento: 'Bernalar langkah demi langkah',
      embeddings: 'Embedding: pencarian dan RAG (tidak mengobrol)',
    },
    datos: (tam: string, ram: string) => `Unduhan ≈ ${tam} · RAM yang disarankan ≈ ${ram}`,
    instalado: 'Terpasang',
    descargando: 'Mengunduh…',
    elegir: 'Pilih',
    elegirDe: (n: string) => `Pilih ${n} untuk mengunduhnya`,
    fueraDeLista: 'Model ini tidak ada dalam saran: kemampuannya akan diketahui setelah diunduh.',
  },
  lmStudio: {
    titulo: 'LM Studio',
    encendido: 'Terdeteksi',
    apagado: 'Tidak terdeteksi',
    local: 'Di komputer ini',
    comprobar: 'Periksa lagi',
    descripcionEncendido:
      'Server lokal LM Studio merespons di 127.0.0.1:1234. Modelnya sudah bisa dipakai di Chat dan Zen-Pas; untuk memakainya di kombo, tambahkan sebagai penyedia lokal.',
    descripcionApagado: 'Server lokal LM Studio tidak merespons di 127.0.0.1:1234.',
    sinModelos: 'LM Studio tidak punya model yang tersedia: unduh atau muat model di LM Studio.',
    modelos: (n: number) => `${n} model LM Studio`,
    embedding: 'Embedding',
    usarEnCombos: 'Pakai di kombo',
    anadido: 'LM Studio ditambahkan sebagai penyedia lokal: sekarang bisa dipilih di Kombo.',
    yaEstaba: 'LM Studio sudah ada di antara penyedia Anda.',
    irACombos: 'Buka Kombo',
    soloLectura:
      'Model diunduh dari sini dengan CLI LM Studio (lms); untuk memuat atau menghapusnya, gunakan LM Studio.',
  },
  reglasIa: {
    explicacion:
      'WolfCore menambahkan ke proyek Anda satu blok instruksi untuk asisten AI seperti Claude atau Cursor; teks Anda sendiri tidak diubah.',
    estado: 'Status',
    estados: {
      sin: 'Tanpa aturan',
      alDia: 'Aturan terbaru',
      nueva: 'Ada versi baru',
      rotas: 'Penanda rusak',
    },
    anadir: 'Tambahkan aturan WolfCore',
    actualizar: 'Perbarui aturan',
    quitar: 'Hapus aturan WolfCore',
    abrirEditor: 'Buka file di editor',
    cerrarEditor: 'Tutup editor',
    ayudaAlDia: 'Aturan di file ini sudah merupakan aturan versi WolfCore Dev ini.',
    ayudaRotas:
      'Penanda blok WolfCore Dev tidak lengkap atau berulang: perbaiki di editor sebelum menambah atau menghapus aturan.',
  },
  terminalRemota: terminalRemotaId.ui,
  agenda: agendaId.ui.agenda,
  reloj: agendaId.ui.reloj,
  editorPdf: editoresId.pdf,
  editorCodigoExt: editoresId.codigo,
  instalaciones: instalacionesId.ui,
  exportarProyecto: exportarProyectoId.ui,
  piezasTerminal: {
    ui: piezasTerminalId.ui,
    piezas: piezasTerminalId.piezas,
    integraciones: piezasTerminalId.integraciones,
  },
  p6: {
    grabacion: {
      nombrePantalla: (nombre: string, ancho: number, alto: number, principal: boolean) =>
        `${nombre} · ${ancho}×${alto}${principal ? ' · utama' : ''}`,
      pantallaAyuda:
        'Seluruh monitor direkam, beserta semua yang tampil di dalamnya. Jika ada beberapa monitor, pilih yang Anda inginkan lewat gambar mininya.',
      ventanaAyuda:
        'Hanya jendela yang dipilih yang direkam, tanpa bagian desktop lainnya. Untuk merekam seluruh monitor, pilih opsi layar penuh.',
      sinMiniatura: 'Tanpa pratinjau',
    },
    captura: {
      seleccionar: 'Pilih',
      seleccionarAyuda:
        'Pilih: pilih sebuah anotasi untuk memindahkan, mengubah ukuran, atau menghapusnya',
      pincel: 'Kuas',
      pincelAyuda: 'Kuas: gambar bebas dengan tangan',
      resaltarZona: 'Sorot area',
      eliminar: 'Hapus anotasi yang dipilih (Del)',
      ayudaSeleccion:
        'Seret untuk memindahkan · gagang untuk mengubah ukuran · Del untuk menghapus',
    },
    wsl: {
      reqHyperV: 'Hyper-V (tidak diperlukan untuk WSL 2)',
      reqHipervisor: 'Platform Hypervisor Windows (tidak diperlukan untuk WSL 2)',
      guiaTitulo: 'Instalasi WSL pertama, langkah demi langkah',
      guiaPaso1:
        'Centang «Subsistem Windows untuk Linux» dan «Platform Mesin Virtual»: WSL 2 membutuhkan keduanya.',
      guiaPaso2:
        'Hyper-V dan «Platform Hypervisor Windows» tidak diperlukan untuk WSL 2: keduanya hanya untuk Docker dengan Hyper-V atau mesin virtual, dan Windows Home tidak memiliki Hyper-V.',
      guiaPaso3: 'Klik OK dan mulai ulang komputer saat Windows memintanya.',
      guiaUac:
        'Saat jendela itu terbuka, Windows akan meminta izin administrator: ini normal dan ditangani Windows, bukan WolfCore Dev.',
    },
    apariencia: {
      forzarTitulo: 'Tampilkan animasi meskipun Windows menonaktifkannya',
      forzarAyuda:
        'Secara bawaan pengaturan Windows dihormati: jika «Efek animasi» dimatikan (Aksesibilitas › Efek visual), animasi pembuka hanya berupa pudar singkat. Ini umum di komputer baru dan lewat desktop jarak jauh atau AnyDesk. Aktifkan untuk melihat animasi pembuka penuh.',
    },
  },
  topologia: topologiaId,
  q5b: q5bId,
  q10: q10Id,
  q8: q8Id,
  q11: q11Id,
  qa022: { ...qa022Id, palabrasClave: { ...qa022Id.palabrasClave, ...p8Id.palabrasClave } },
  r11: r11Id,
  p8: p8Id,
  r17: r17Id,
  r18: r18Id,
  r19: r19Id,
  traslado: trasladoId,
  p10: p10Id,
  p4voz: p4vozId,
  p4: p4Id,
  p5: p5Id,
  p11a: p11aId,
  p11d: p11dId,
  r20: r20Id,
  r21: r21Id,
  p11c: p11cId.ui,
  p2: p2Id,
  p3: p3Id,
  prepararIa: p6Id,
  p7: p7Id.ui,
  p11b: p11bId,
  p11e: p11eId,
  reporte: reporteId,
  telegramPantalla: telegramPantallaId,
  github: githubId.ui,
  primerosPasos: {
    titulo: 'Asisten langkah pertama',
    pasoDe: (n: number, total: number) => `Langkah ${n} dari ${total}`,
    etiquetas: {
      bienvenida: 'Selamat datang',
      empezar: 'Mulai',
      servidor: 'Server web',
      stack: 'Teknologi',
      https: 'HTTPS',
      sitio: 'Situs pertama',
    },
    hecho: 'Selesai',
    atras: 'Kembali',
    omitir: 'Lewati langkah ini',
    luego: 'Nanti saja',
    continuar: 'Lanjut',
    cerrar: 'Tutup asisten',
    recomendado: 'Disarankan',
    tardaMas: 'Butuh waktu lebih lama',
    yaHecho: 'Sudah selesai',
    salir: {
      titulo: 'Keluar dari asisten?',
      texto: 'Yang sudah terpasang tetap ada. Anda bisa membukanya lagi dari Pengaturan › Umum.',
      seguir: 'Tetap di sini',
      salir: 'Keluar',
    },
    bienvenida: {
      titulo: 'Selamat datang di WolfCore Dev',
      texto:
        'Dalam beberapa menit Anda akan punya server web, bahasa pemrograman Anda, dan jika mau, database, lengkap dengan situs pertama di https://my-site.test. Anda boleh melewati langkah mana pun.',
      idioma: 'Bahasa',
      tema: 'Tema',
      nota: 'Tidak ada yang dipasang atau diubah sampai Anda menekan tombol di setiap langkah.',
      empezar: 'Mulai',
    },
    empezar: {
      titulo: 'Bagaimana Anda ingin memulai?',
      texto:
        'Pilih cara memulai proyek pertama Anda: dari nol, mengimpor dari program lain, atau memulihkan profil.',
      cero: 'Mulai dari nol',
      ceroTexto: 'Kami hanya memasang yang Anda pilih.',
      importar: 'Bawa proyek saya',
      importarTexto:
        'Dari Laragon, XAMPP, Herd, FlyEnv, WampServer, ServBay, atau EnvKit. Anda akan melihat daftarnya sebelum mengimpor.',
      encontrado: (programa: string, n: number) => `Ditemukan: ${programa} · ${n} proyek`,
      ninguno:
        'Kami tidak menemukan Laragon, XAMPP, Herd, FlyEnv, WampServer, ServBay, maupun EnvKit di komputer ini.',
      abrirImportador: 'Buka pengimpor',
      perfil: 'Pulihkan profil',
      perfilTexto: 'Berkas .wolfperfil yang diekspor dari komputer lain.',
      abrirPerfil: 'Pilih profil',
      otraPila: (programa: string) =>
        `${programa} mungkin memakai port 80 dan 3306. WolfCore Dev tidak akan menghentikannya: tutup sendiri atau pakai port lain di langkah berikutnya.`,
    },
    servidor: {
      titulo: 'Server web',
      texto: 'Menyajikan situs .test Anda. Hanya mendengarkan di komputer ini (127.0.0.1).',
      nginx: 'Cepat dan ringan. Melayani sebagian besar proyek.',
      apache: 'Untuk situs dengan .htaccess. Berjalan di belakang Nginx.',
      puertoOcupado: (puerto: number, programa: string) =>
        `Port ${puerto} dipakai oleh ${programa}. WolfCore Dev tidak akan menghentikannya.`,
      usarOtroPuerto: 'Pakai port lain',
      sinArreglo: 'Tidak ada perbaikan otomatis: tutup program itu atau periksa di Doctor.',
      puertoCambiado: 'Selesai: WolfCore Dev akan memakai port lain.',
      carpeta: 'Folder proyek',
      cambiar: 'Ubah…',
      vigilar: 'Tambahkan proyek baru di folder ini secara otomatis',
      instalar: (nombre: string) => `Pasang ${nombre}`,
    },
    stack: {
      titulo: 'Pilih teknologi Anda',
      texto: 'Profil mencentang pilihan yang umum. Anda bisa mengubah kotak mana pun.',
      perfiles: {
        php: 'PHP / Laravel',
        wordpress: 'WordPress',
        node: 'Node / JS',
        python: 'Python',
        go: 'Go',
        rust: 'Rust',
        personalizado: 'Kustom',
      },
      lenguajes: 'Bahasa dan alat',
      base: 'Database',
      ninguna: 'Tidak ada',
      componentes: {
        php: 'Laravel, WordPress, dan PHP',
        composer: 'Paket PHP',
        node: 'JavaScript dan TypeScript',
        python: 'Skrip, Django, dan FastAPI',
        go: 'Server dan alat dengan Go',
        rust: 'Server cepat dan aman dengan Rust',
        mailpit: 'Email uji',
        redis: 'Cache dan antrean',
      },
      bases: {
        mysql: 'Paling kompatibel (8.4 LTS)',
        mariadb: 'Kompatibel dengan MySQL',
        postgresql: 'Untuk data kompleks',
      },
      sinVersion: 'Tidak ada versi dengan checksum resmi: tidak ditawarkan.',
      total: (tamano: string) =>
        `Sekitar ${tamano} akan diunduh dari sumber resmi. Setiap berkas diverifikasi dengan checksum SHA-256.`,
      totalSinTamano:
        'Diunduh dari sumber resmi. Setiap berkas diverifikasi dengan checksum SHA-256.',
      nada: 'Semua yang dicentang sudah terpasang.',
      instalar: (n: number) => `Pasang (${n})`,
    },
    plan: {
      listo: 'Siap',
      seInstalara: 'Akan dipasang',
      cargando: 'Membaca katalog…',
    },
    progreso: {
      fases: {
        esperando: 'Menunggu',
        descargando: 'Mengunduh',
        verificando: 'Memverifikasi checksum',
        extrayendo: 'Mengekstrak',
        compilando: 'Mengompilasi',
        listo: 'Siap',
        error: 'Kesalahan',
        cancelado: 'Dibatalkan',
      },
      cancelar: 'Batal',
      reintentar: 'Coba lagi',
      reintentarFallidos: 'Coba lagi yang gagal',
      anuncio: (nombre: string, fase: string) => `${nombre}: ${fase}`,
    },
    https: {
      titulo: 'Domain .test dan HTTPS',
      texto:
        'WolfCore Dev membuat otoritas sertifikat khusus untuk komputer ini, terbatas pada nama .test.',
      instalada: 'Dipercaya di komputer ini',
      noInstalada: 'Belum dipercaya',
      instalar: 'Pasang otoritas lokal',
      confirmarTitulo: 'Pasang otoritas lokal',
      confirmarTexto:
        'Windows akan menampilkan peringatan keamanan: konfirmasikan bahwa Anda memercayai «WolfCore Dev». Hanya berlaku untuk nama .test.',
      firefox: 'Juga di Firefox (tutup dulu)',
      node: 'Juga di Node.js (setiap terminal)',
      hosts:
        'Setiap situs menambahkan baris «127.0.0.1 nama.test» ke berkas hosts. Windows meminta izin administrator saat berkas diubah.',
      omitido:
        'Tanpa ini, situs terbuka dengan peringatan browser. Anda bisa melakukannya nanti di Pengaturan › HTTPS.',
    },
    sitio: {
      titulo: 'Situs pertama Anda',
      texto: 'Kami membuatnya sekarang dan membukanya di browser Anda.',
      opciones: {
        php: {
          titulo: 'Halaman awal PHP',
          texto: 'Sebuah index.php yang menampilkan versi PHP.',
          coste: 'Tanpa unduhan · beberapa detik',
        },
        laravel: {
          titulo: 'Laravel',
          texto: 'Aplikasi Laravel baru.',
          coste: 'Mengunduh paket · beberapa menit',
        },
        node: {
          titulo: 'Node.js',
          texto: 'Server kecil di server.js.',
          coste: 'Tanpa unduhan · beberapa detik',
        },
        react: {
          titulo: 'Vite + React',
          texto: 'Proyek React dengan Vite.',
          coste: 'Mengunduh paket · beberapa menit',
        },
      },
      existente: 'Saya sudah punya proyek',
      existenteTexto: 'Pilih foldernya di Proyek: disajikan di tempatnya, tidak ada yang disalin.',
      elegirCarpeta: 'Pilih folder saya',
      nombre: 'Nama',
      url: (url: string) => `Akan terbuka di ${url}`,
      nombreInvalido: 'Gunakan huruf kecil, angka, dan tanda hubung (maksimal 40).',
      nombreUsado: 'Sudah ada situs dengan nama itu.',
      antes: 'Sebelum membuat',
      sinCarpeta: 'Pilih dulu folder proyek di langkah Server web.',
      crear: (dominio: string) => `Buat ${dominio}`,
      creando: 'Membuat situs…',
      fallo: 'Situs tidak dapat dibuat.',
      deshacer: 'Batalkan yang sudah dibuat',
      deshacerTitulo: 'Batalkan yang sudah dibuat',
      deshacerTexto:
        'Situs dan barisnya di berkas hosts akan dihapus. Jika folder hanya berisi yang dibuat asisten, folder dipindahkan ke Recycle Bin.',
      deshecho: 'Situs telah dihapus.',
      deshechoCarpeta: 'Situs telah dihapus dan foldernya ada di Recycle Bin.',
    },
    final: {
      titulo: 'Semua siap',
      comprobando: 'Memeriksa situs…',
      ok: (url: string) => `${url} merespons.`,
      abrir: 'Buka di browser',
      irProyectos: 'Buka Proyek',
      bloqueado: 'Ada yang menghalangi situs terbuka:',
      bloqueos: {
        servicio: (nombre: string) => `${nombre} mati.`,
        puerto: (puerto: number, programa: string) => `Port ${puerto} dipakai oleh ${programa}.`,
        ca: 'Browser belum memercayai otoritas lokal.',
        noResponde: (puerto: number) => `Tidak ada yang merespons di port ${puerto}.`,
      },
      encender: 'Nyalakan',
      encenderTitulo: (nombre: string) => `Nyalakan ${nombre}`,
      encenderTexto: 'Hanya berjalan di komputer ini (127.0.0.1).',
      comprobar: 'Periksa lagi',
      sinSitio: 'Anda belum membuat situs: bisa dilakukan kapan saja dari Proyek.',
      cambios: 'Ini yang berubah di komputer Anda',
      sinCambios: 'Tidak ada yang berubah di komputer Anda.',
      cambio: {
        instalado: (nombre: string, version: string) =>
          `${nombre} ${version}, di folder data WolfCore Dev`,
        phpDefecto: (rama: string) => `PHP ${rama} adalah PHP untuk terminal`,
        carpeta: (ruta: string) => `Folder proyek: ${ruta}`,
        ca: 'Otoritas lokal di sertifikat pengguna Anda',
        firefox: 'Firefox memercayai otoritas lokal',
        node: 'Variabel NODE_EXTRA_CA_CERTS milik pengguna Anda',
        sitio: (dominio: string) => `Situs ${dominio} dan barisnya di berkas hosts`,
        puerto: 'Satu port WolfCore Dev diubah agar tidak bentrok dengan program lain',
      },
      recorrido: 'Mau kami tunjukkan di mana semuanya berada?',
      verRecorrido: 'Lihat tur (1 menit)',
      terminar: 'Selesai',
    },
    reabrir: {
      ajustes: 'Asisten langkah pertama',
      ajustesAyuda:
        'Menyiapkan server web, bahasa, HTTPS, dan situs pertama. Menandai yang sudah selesai.',
      abrir: 'Buka',
      paleta: 'Buka asisten langkah pertama',
      vacio: 'Pertama kali? Siapkan lingkungan Anda dalam beberapa menit.',
      vacioBoton: 'Siapkan lingkungan saya',
    },
  },
  adjuntos: {
    adjuntar: 'Lampirkan gambar atau dokumen',
    adjuntarDocumentos: 'Lampirkan dokumen (model ini tidak menerima gambar)',
    leyendo: 'Membaca dokumen…',
    quitar: 'Hapus',
    paginasUsadas: '{n} dari {total} halaman pertama digunakan',
    caracteresUsados: '{n} karakter pertama digunakan',
    maximo: 'Anda dapat melampirkan hingga {n} dokumen per pesan.',
    tipoNoAdmitido: '«{nombre}» tidak dapat dilampirkan: gunakan PDF, DOCX, XLSX, teks, atau kode.',
    grande: '«{nombre}» terlalu besar: maksimal {tamano}.',
    ayuda: 'Dokumen: PDF, DOCX, XLSX, teks, atau kode (hingga {n}), dibaca di komputer ini.',
    soltar: 'Letakkan gambar atau dokumen Anda di sini',
    enviados: 'Dokumen terlampir',
    nubeTitulo: 'Kirim dokumen ke cloud',
    nubeUno: 'Isi «{nombre}» akan dikirim ke {proveedor}.',
    nubeVarios: 'Isi dokumen-dokumen ini akan dikirim ke {proveedor}:',
    nubeNota:
      'Teks diekstrak di komputer ini. Penyedia akan menerimanya dan memprosesnya sesuai ketentuannya sendiri.',
    recordar: 'Ingat pilihan saya di percakapan ini',
    enviar: 'Kirim',
    cancelar: 'Batal',
    preguntaDocumento: 'Ringkas dokumen ini.',
  },

  p12: p12Id,
};
