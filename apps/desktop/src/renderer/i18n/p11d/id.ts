import type { TextosP11d } from './es';

/** P11 (id). Misma forma que `es.ts`. */
export const p11dId: TextosP11d = {
  git: {
    pestana: 'Kabar baru',
    boton: (n: number): string => `Kabar baru (${n})`,
    botonAyuda:
      'Commit baru di remote dan, jika GitHub terhubung, issue, pull request, dan komentar baru.',
    descripcion:
      'Hal baru di remote proyek ini. Tidak ada yang berubah di folder Anda sampai Anda menekan «Tarik perubahan».',
    commitsTitulo: (rama: string): string => `Commit baru di ${rama}`,
    commitsNinguno: 'Tidak ada commit baru di remote.',
    sinRevisar: 'Remote proyek ini belum diperiksa. Tekan «Segarkan» untuk melihatnya sekarang.',
    sinRemoto: 'Cabang ini tidak mengikuti cabang remote mana pun: tidak ada yang perlu ditarik.',
    errorRemoto:
      'Remote tidak dapat diperiksa. Periksa koneksi dan pastikan Git memiliki akses ke repositori (coba «git fetch» di Terminal), lalu tekan «Segarkan».',
    yMas: (n: number): string => `…dan ${n} lainnya.`,
    traer: 'Tarik perubahan',
    consultado: (fecha: string): string => `Diperiksa: ${fecha}`,
    actualizar: 'Segarkan',
    githubTitulo: 'Di GitHub',
    githubNinguna: 'Tidak ada issue, pull request, atau komentar baru.',
    githubSinSesion:
      'Hubungkan akun GitHub Anda untuk melihat issue, pull request, dan komentar baru repositori ini di sini.',
    githubError:
      'GitHub tidak dapat diperiksa. Periksa koneksi dan pastikan akun Anda memiliki akses ke repositori ini, lalu tekan «Segarkan».',
    githubLimite:
      'GitHub meminta menunggu sebelum memeriksa lagi. Yang ditampilkan adalah data terakhir; coba lagi nanti.',
    githubNota: 'Hanya baca: «Tandai sudah dibaca» disimpan di komputer ini, bukan di GitHub.',
    tipoIssue: 'Issue',
    tipoPr: 'Pull request',
    tipoComentario: 'Komentar',
    abrir: 'Buka',
    marcarLeido: 'Tandai sudah dibaca',
    marcarTodo: 'Tandai semua sudah dibaca',
    nuevo: 'Baru',
    errorAccion: 'Tindakan tidak dapat diselesaikan',
    ajustesIndice: 'Riwayat, Git, dan email',
  },
  remoto: {
    canalEtiqueta: 'Saluran kendali jarak jauh',
    telegramResumen:
      'Gratis. Anda memerlukan akun Telegram dan bot yang dibuat dengan @BotFather (sekitar dua menit). Berguna untuk menerima pemberitahuan dan memberi perintah dari obrolan Anda.',
    whatsappResumen:
      'Hanya pemberitahuan. Menggunakan API resmi Meta (WhatsApp Cloud API): Anda memerlukan akun pengembang Meta dan Meta menagih setiap pemberitahuan yang terkirim.',
    necesitaTitulo: 'Yang Anda perlukan',
    necesita1: 'Akun pengembang Meta dan aplikasi dengan produk WhatsApp. Membuatnya gratis.',
    necesita2:
      'Nomor bisnis. Meta memberi nomor uji gratis yang hanya bisa mengirim ke nomor yang Anda izinkan (maksimal lima). Untuk pemakaian rutin, daftarkan nomor sendiri yang tidak dipakai di aplikasi WhatsApp.',
    necesita3: 'Token akses permanen dan templat pesan yang disetujui Meta.',
    cuestaTitulo: 'Biayanya',
    cuesta1:
      'Meta menagih setiap pesan yang terkirim menurut negara nomor penerima. Periksa tarif yang berlaku sebelum mengaktifkan pemberitahuan.',
    cuesta2:
      'WolfCore Dev tidak memungut biaya dan tidak memakai perantara: pesan dikirim dari komputer Anda ke Meta. Agar tidak boros, paling banyak sepuluh pemberitahuan dikirim per jam.',
    verTarifas: 'Lihat tarif Meta',
    soloAvisos:
      'Lewat WhatsApp hanya dikirim pemberitahuan. Menerima perintah mengharuskan server dipublikasikan di Internet; untuk memberi perintah dari ponsel gunakan Telegram. Tidak ada program yang mengotomatiskan WhatsApp Web: Meta memblokir nomor yang melakukannya.',
    asistenteTitulo: 'Atur pemberitahuan WhatsApp',
    p1Titulo: 'Buat aplikasi di Meta dan salin pengenalnya',
    p1Texto:
      'Di Meta for Developers buat aplikasi dan tambahkan produk WhatsApp. Di «Penyiapan API» Anda akan melihat ID nomor telepon dan ID akun WhatsApp Business: salin ke sini (hanya angka; bukan nomor telepon).',
    abrirMeta: 'Buka Meta for Developers',
    idNumero: 'ID nomor telepon',
    idCuenta: 'ID akun WhatsApp Business',
    p2Titulo: 'Tempel token akses',
    p2Texto:
      'Token sementara di dasbor kedaluwarsa dalam beberapa jam. Untuk pemberitahuan berkelanjutan, buat pengguna sistem di pengaturan bisnis dan buat token permanen dengan izin whatsapp_business_messaging dan whatsapp_business_management.',
    token: 'Token akses',
    tokenGuardado: (final: string): string =>
      `Token disimpan (berakhiran ${final}). Disimpan terenkripsi di komputer ini.`,
    guardarComprobar: 'Simpan dan periksa',
    numeroVerificado: (telefono: string, nombre: string): string =>
      `Meta mengenalinya: ${telefono} · ${nombre}`,
    borrarToken: 'Hapus token',
    borrarTokenTexto:
      'Hapus token WhatsApp dari komputer ini? Pemberitahuan WhatsApp akan dimatikan.',
    p3Titulo: 'Masukkan nomor WhatsApp Anda',
    p3Texto:
      'Ini nomor yang akan menerima pemberitahuan, dengan kode negara (misalnya 57 300 123 4567). Jika memakai nomor uji Meta, tambahkan dulu nomor Anda ke daftar penerima di dasbor API.',
    destino: 'Nomor penerima pemberitahuan',
    p4Titulo: 'Kirim pesan uji',
    p4Texto:
      'Yang dikirim adalah templat «hello_world» yang dibuat Meta untuk setiap akun. Jika sampai, token, pengenal, dan nomor Anda sudah benar.',
    probar: 'Kirim pesan uji',
    probarTitulo: 'Kirim pesan uji?',
    probarTexto: (numero: string): string =>
      `Pesan WhatsApp sungguhan akan dikirim ke ${numero}. Meta dapat menagihnya sesuai tarifnya.`,
    enviado: 'Pesan terkirim. Periksa WhatsApp Anda.',
    p5Titulo: 'Buat templat pemberitahuan',
    p5Texto:
      'Meta hanya mengizinkan pemberitahuan dengan templat yang disetujui (pesan bebas hanya berlaku 24 jam setelah Anda menulis ke nomor itu). Buat templat ini di WhatsApp Manager › Templat pesan dengan kategori «Utilitas». Peninjauan biasanya beberapa menit dan paling lama sehari.',
    plantillaNombre: 'Nama templat',
    plantillaIdioma: 'Kode bahasa (es, id, en_US…)',
    plantillaCuerpoTitulo: 'Isi templat (salin apa adanya)',
    plantillaCuerpo:
      'Pemberitahuan WolfCore Dev: {{1}}. Detail: {{2}}. Dikirim dari komputer Anda.',
    plantillaEjemplos:
      'Contoh nilai variabel: {{1}} «Layanan berhenti» dan {{2}} «Nginx berhenti».',
    comprobarPlantilla: 'Simpan dan periksa templat',
    probarPlantilla: 'Uji dengan templat ini',
    estadoAprobada: 'Disetujui Meta.',
    estadoPendiente: 'Sedang ditinjau: periksa lagi beberapa menit lagi.',
    estadoRechazada:
      'Meta menolak atau menjedanya: lihat alasannya di WhatsApp Manager, perbaiki, lalu periksa lagi.',
    estadoOtroIdioma:
      'Templat ada, tetapi kode bahasanya berbeda: tulis di sini kode yang Anda pilih saat membuatnya.',
    estadoNoExiste:
      'Tidak ada templat dengan nama itu di akun ini: buat dengan nama yang persis sama lalu periksa lagi.',
    ejemploTitulo: 'Pesan uji',
    ejemploCuerpo: 'Jika Anda membaca ini, pemberitahuan WhatsApp berfungsi',
    p6Titulo: 'Aktifkan pemberitahuan dan pilih jenisnya',
    p6Texto:
      'Setiap pemberitahuan yang dicentang dikirim dengan templat Anda: paling banyak satu per menit dari sumber yang sama dan sepuluh per jam.',
    activar: 'Kirim pemberitahuan lewat WhatsApp',
    ultimoBien: (fecha: string): string => `Pengiriman terakhir: ${fecha}. Diterima Meta.`,
    ultimoMal: (fecha: string, motivo: string): string =>
      `Pengiriman terakhir: ${fecha}. Gagal: ${motivo}`,
    omitidos: (n: number): string => `${n} pemberitahuan tidak dikirim karena batas frekuensi.`,
    desvincular: 'Hapus WhatsApp',
    desvincularTexto:
      'Hapus token dan semua pengaturan WhatsApp dari komputer ini? Di Meta tidak ada yang berubah.',
  },
  ia: {
    avisoGratis:
      'Paket gratis memiliki batas yang sering berubah, dan beberapa penyedia memakai apa yang Anda kirim untuk meningkatkan model mereka. Jangan kirim kunci, data pribadi, atau kode privat lewat paket gratis. Selalu gunakan kunci Anda sendiri: layanan yang membagikan kunci orang lain tidak dapat dipercaya dan tidak ditawarkan di sini.',
    entrena: 'Paket gratisnya dapat memakai apa yang Anda kirim untuk meningkatkan modelnya.',
    freeTexto:
      'Program sumber terbuka (FreeLLMAPI) yang dipasang di komputer Anda dan menyatukan paket gratis beberapa penyedia dalam satu alamat. Anda menambahkan kunci Anda sendiri; tidak memakai kunci orang lain. Sebagai kunci, tempel kunci terpadu yang ditampilkan program.',
    freeAviso:
      'Ditujukan untuk percobaan pribadi: setiap penyedia tetap memiliki batas dan ketentuan penggunaan datanya. Program harus berjalan di komputer Anda agar dapat menjawab.',
    freeRepositorio: 'Lihat repositori dan cara memasangnya',
    enSuEquipo: 'Di komputer Anda',
  },
  codigos: {
    'whatsapp.argumento_invalido': 'Nilai tidak valid: {campo}. Periksa lalu coba lagi.',
    'whatsapp.token_invalido':
      'Teks itu tidak tampak seperti token akses Meta. Salin seluruhnya dari dasbor aplikasi, tanpa spasi.',
    'whatsapp.token_rechazado':
      'Meta menolak token: sudah kedaluwarsa atau dicabut. Buat yang baru (sebaiknya token permanen pengguna sistem) dan tempel di langkah 2.',
    'whatsapp.sin_permiso':
      'Token tidak punya izin untuk nomor ini. Beri izin whatsapp_business_messaging dan whatsapp_business_management serta tetapkan akun WhatsApp ke pengguna sistem.',
    'whatsapp.destino_no_permitido':
      'Meta tidak mengizinkan pengiriman ke nomor itu. Dengan nomor uji, tambahkan dulu ke daftar penerima di dasbor API.',
    'whatsapp.plantilla':
      'Meta tidak menerima templat: tidak ada dengan nama dan bahasa itu, belum disetujui, atau variabelnya tidak cocok. Tinjau di langkah 5.',
    'whatsapp.limite':
      'Meta membatasi pengiriman untuk sementara. Tunggu beberapa menit sebelum mencoba lagi.',
    'whatsapp.no_entregable':
      'Pesan tidak dapat dikirim. Pastikan nomor itu memiliki WhatsApp dan menyertakan kode negara.',
    'whatsapp.pago':
      'Meta meminta metode pembayaran yang valid di akun WhatsApp Business. Tambahkan di pengaturan bisnis.',
    'whatsapp.dato_rechazado':
      'Meta menolak salah satu nilai. Periksa pengenal dari langkah 1 dan nomor tujuan.',
    'whatsapp.fallo': 'Meta menjawab dengan galat (kode {estado}). Coba lagi nanti.',
    'whatsapp.sin_red':
      'Tidak dapat terhubung ke Meta. Periksa koneksi Internet Anda lalu coba lagi.',
    'whatsapp.sin_confirmar': 'Konfirmasikan tindakan di dialog sebelum melanjutkan.',
    'whatsapp.incompleto':
      'Penyiapan belum lengkap: selesaikan langkah-langkah sebelumnya (pengenal, token, dan nomor tujuan).',
  },
};
