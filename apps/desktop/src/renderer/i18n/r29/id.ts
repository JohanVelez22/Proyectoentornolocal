/** Textos de «Optimizar Windows» (R29) en indonesio. */
import type { TextosR29 } from './es';

export const r29Id: TextosR29 = {
  optimizar: {
    irLimpiezaDisco: 'Kosongkan ruang disk',
    titulo: 'Optimalkan Windows',
    intro:
      'Pengaturan yang DAPAT DIKEMBALIKAN agar Windows lebih ringan dan lebih privat, dirancang untuk komputer pengembangan. Sebelum apa pun diterapkan, keadaan sebelumnya disimpan dan Anda ditampilkan pratinjau; “Urungkan” memulihkannya.',
    noWindows: 'Alat ini hanya untuk Windows.',

    guiaTitulo: 'Cara kerjanya dan apa yang TIDAK disentuh',
    guia1:
      'Pilih pengaturan yang Anda inginkan dan tekan “Terapkan”: WolfCore Dev terlebih dahulu menyimpan keadaan sebelumnya dan meminta konfirmasi yang MENCANTUMKAN semua yang akan diubah.',
    guia2:
      'Pengaturan privasi dan tampilan tidak memerlukan izin administrator. Pengaturan layanan dan daya memerlukannya: semuanya diterapkan sekaligus dengan SATU permintaan administrator.',
    guia3:
      '“Urungkan” memulihkan persis keadaan yang ada sebelum terakhir kali Anda menerapkan (nilai dan tipe asli, atau yang sebelumnya tidak ada akan dihapus).',
    guia4:
      'Perubahan tampilan dan privasi terlihat sepenuhnya setelah memulai ulang Explorer atau keluar dari sesi. Anda dapat menggunakan tombol “Mulai ulang Explorer” kapan saja.',
    guia5:
      'TIDAK PERNAH menyentuh keamanan: tidak Defender, Firewall, Kontrol Akun Pengguna (UAC), Windows Update, SmartScreen, isolasi inti, BitLocker, maupun berkas “hosts”.',

    cargando: 'Membaca keadaan saat ini…',
    catPrivacidad: 'Privasi',
    catVisual: 'Performa visual',
    catServicios: 'Layanan yang tidak perlu',
    catEnergia: 'Daya',
    catRendimiento: 'Kinerja',
    catComodidad: 'Kenyamanan',

    sinAdmin: 'Tanpa administrator',
    necesitaAdmin: 'Memerlukan administrator',
    yaAplicado: 'Sudah diterapkan',
    noDisponible: 'Tidak tersedia di komputer ini',

    seleccionarTodo: 'Pilih semua',
    seleccionarMinimo: 'Hanya yang minimum',
    limpiar: 'Hapus pilihan',
    aplicar: 'Terapkan yang dipilih',
    deshacer: 'Urungkan perubahan terakhir',
    reiniciarExplorador: 'Mulai ulang Explorer',

    reversibleNota:
      'Semuanya dapat dikembalikan: keadaan sebelumnya disimpan dan “Urungkan” memulihkannya. Tidak ada yang diterapkan tanpa konfirmasi Anda.',
    reinicioNota:
      'Beberapa perubahan tampilan terlihat sepenuhnya setelah memulai ulang Explorer atau keluar dari sesi.',
    nadaSeleccionado: 'Pilih setidaknya satu pengaturan.',
    aplicadoOk: 'Pengaturan diterapkan.',
    deshechoOk: 'Keadaan sebelumnya telah dipulihkan.',
    exploradorOk: 'Explorer telah dimulai ulang.',
    cancelado: 'Dibatalkan; tidak ada yang diubah.',
    denegado: 'Tidak dikonfirmasi, sehingga tidak ada yang diubah.',
    aislado: 'Diblokir: ini folder data uji, jadi tidak ada yang nyata yang diubah.',
    error: 'Operasi tidak dapat diselesaikan.',
    ignorados:
      'Beberapa entri tersimpan tidak valid dan dibiarkan apa adanya (tidak ada yang diubah di luar daftar).',

    minimoEtiqueta: 'Termasuk dalam «Hanya yang minimum»',
    deshacerTitulo: 'Urungkan: ini akan dipulihkan',
    deshacerNada: 'Belum ada yang bisa diurungkan.',
    // Nombre, detalle y riesgo de cada ajuste (por ID).
    ajPublicidadNombre: 'ID iklan',
    ajPublicidadDetalle: 'Mematikan pengenal yang digunakan aplikasi untuk mempersonalisasi iklan.',
    ajPublicidadRiesgo: 'Tanpa risiko; iklan akan kurang dipersonalisasi.',
    ajExperienciasNombre: 'Pengalaman yang disesuaikan',
    ajExperienciasDetalle:
      'Mematikan penggunaan data diagnostik untuk mempersonalisasi tips dan iklan. Tidak memengaruhi pembaruan.',
    ajExperienciasRiesgo: 'Tanpa risiko.',
    ajRegistroAppsNombre: 'Pelacakan aplikasi yang dibuka',
    ajRegistroAppsDetalle:
      'Berhenti mencatat aplikasi yang Anda buka untuk disarankan di menu Mulai.',
    ajRegistroAppsRiesgo: 'Tanpa risiko; menu Mulai tidak lagi menyarankan aplikasi terbaru.',
    ajContenidoNombre: 'Konten dan aplikasi yang disarankan',
    ajContenidoDetalle:
      'Menghapus konten yang disarankan dan aplikasi yang dipromosikan dari menu Mulai dan Pengaturan.',
    ajContenidoRiesgo: 'Tanpa risiko.',
    ajTransparenciaNombre: 'Efek transparansi',
    ajTransparenciaDetalle: 'Menghilangkan efek transparansi untuk meringankan komposisi tampilan.',
    ajTransparenciaRiesgo: 'Hanya estetika.',
    ajAnimacionesNombre: 'Animasi',
    ajAnimacionesDetalle:
      'Menghilangkan animasi saat meminimalkan/memaksimalkan jendela dan animasi bilah tugas.',
    ajAnimacionesRiesgo: 'Hanya estetika; antarmuka terasa lebih cepat.',
    ajXboxNombre: 'Layanan Xbox',
    ajXboxDetalle:
      'Mengatur layanan Xbox ke “Manual”, karena lingkungan pengembangan tidak membutuhkannya di latar belakang.',
    ajXboxRiesgo:
      'Tanpa risiko: jika Anda memakai Xbox atau Game Bar, layanan dimulai saat diperlukan.',
    ajMapasNombre: 'Pengunduhan peta',
    ajMapasDetalle: 'Mengatur layanan pengunduhan peta offline ke “Manual”.',
    ajMapasRiesgo: 'Tanpa risiko jika Anda tidak memakai peta offline.',
    ajTelemetriaNombre: 'Telemetri (DiagTrack)',
    ajTelemetriaDetalle:
      'Mengatur layanan telemetri Windows (Connected User Experiences) ke «Manual».',
    ajTelemetriaRiesgo:
      'Tanpa risiko; telemetri minimum yang diwajibkan Windows tetap aktif, tidak pernah dimatikan penuh.',
    ajFaxNombre: 'Layanan faks',
    ajFaxDetalle: 'Mengatur layanan faks, yang tidak dipakai lingkungan pengembangan, ke «Manual».',
    ajFaxRiesgo: 'Tanpa risiko selama Anda tidak mengirim faks dari PC ini.',
    ajSysmainNombre: 'SysMain (Superfetch)',
    ajSysmainDetalle:
      'Mengatur SysMain ke «Manual». Hanya ditawarkan bila disk Windows berupa SSD, tempat prapemuatannya nyaris tak membantu.',
    ajSysmainRiesgo: 'Tanpa risiko pada SSD; pada disk mekanis bahkan tidak ditawarkan.',
    ajUltimoAccesoNombre: 'Stempel akses-terakhir NTFS',
    ajUltimoAccesoDetalle:
      'Menonaktifkan stempel «akses terakhir» NTFS: Windows berhenti menulis tanggal setiap kali berkas dibaca.',
    ajUltimoAccesoRiesgo:
      'Tanpa risiko untuk penggunaan normal; alat cadangan yang mengandalkan tanggal itu mungkin menyadarinya.',
    ajPolTelemetriaNombre: 'Telemetri Windows seminimal mungkin',
    ajPolTelemetriaDetalle:
      'Mengatur kebijakan data diagnostik ke «Wajib» (tingkat dasar, paling rendah di Windows 11 Pro). Tidak mematikannya: tingkat 0 hanya untuk edisi Enterprise dan akan memengaruhi pengiriman pembaruan.',
    ajPolTelemetriaRiesgo:
      'Tanpa risiko keamanan; tidak pernah mematikan pembaruan. Karena ini kebijakan, Pengaturan akan menampilkan «Beberapa pengaturan dikelola oleh organisasi Anda».',
    ajCopilotNombre: 'Hapus Windows Copilot',
    ajCopilotDetalle:
      'Menerapkan kebijakan yang menonaktifkan Windows Copilot (asisten AI bawaan) di seluruh sistem. Efek terbatas pada build terbaru (24H2/25H2): di sana aplikasi Copilot dicopot terpisah.',
    ajCopilotRiesgo:
      'Tanpa risiko; hanya menghapus tombol dan panel Copilot. Dapat dikembalikan dengan «Urungkan».',
    ajRecallNombre: 'Matikan analisis Recall',
    ajRecallDetalle:
      'Menerapkan DisableAIDataAnalysis: Windows berhenti menganalisis snapshot untuk Recall. Tidak menghapus komponennya.',
    ajRecallRiesgo:
      'Tanpa risiko; fitur AI yang merekam aktivitas Anda berhenti mengumpulkan. Dapat dikembalikan.',
    ajBusquedaWebNombre: 'Tanpa pencarian web di menu Mulai',
    ajBusquedaWebDetalle:
      'Menerapkan kebijakan yang menghapus saran web dan Bing dari kotak pencarian menu Mulai.',
    ajBusquedaWebRiesgo:
      'Tanpa risiko; pencarian lokal tetap jalan, hanya berhenti meminta ke web. Dapat dikembalikan.',
    ajWidgetsNombre: 'Matikan Widget dan Berita',
    ajWidgetsDetalle:
      'Menerapkan AllowNewsAndInterests=0: menyembunyikan panel Widget dan «Berita dan minat» dari bilah tugas.',
    ajWidgetsRiesgo:
      'Tanpa risiko; hanya menghapus panel itu. Dapat dikembalikan dengan «Urungkan».',
    ajEdgeTelemetriaNombre: 'Telemetri Edge seminimal mungkin',
    ajEdgeTelemetriaDetalle:
      'Menerapkan kebijakan Edge: mematikan pengiriman metrik, personalisasi berbasis diagnostik, dan rekomendasi.',
    ajEdgeTelemetriaRiesgo:
      'Tanpa risiko; tidak menyentuh SmartScreen atau keamanan browser. Dapat dikembalikan.',
    ajArranqueRapidoNombre: 'Matikan mulai cepat',
    ajArranqueRapidoDetalle:
      'Mengatur HiberbootEnabled ke 0. Windows mati sepenuhnya alih-alih menghibernasi kernel; boot sedikit lebih lambat tetapi lebih bersih, tanpa menyentuh hibernasi.',
    ajArranqueRapidoRiesgo:
      'Tanpa risiko; sering memperbaiki shutdown yang tidak tuntas dan masalah setelah pembaruan. Dapat dikembalikan dengan «Urungkan».',
    ajHibernacionNombre: 'Matikan hibernasi',
    ajHibernacionDetalle:
      'Menjalankan «powercfg /hibernate off»: membebaskan hiberfil.sys (beberapa GB) dan menghapus opsi Hibernasi. Ini juga mematikan mulai cepat.',
    ajHibernacionRiesgo:
      'Di laptop, tanpa hibernasi tidak ada hybrid sleep: jika baterai habis saat tidur, pekerjaan yang belum disimpan hilang. Dapat dikembalikan dengan «Urungkan».',
    ajEnergiaNombre: 'Paket “Kinerja tinggi”',
    ajEnergiaDetalle:
      'Mengaktifkan paket daya “Kinerja tinggi” agar kompilasi dan layanan tidak diperlambat.',
    ajEnergiaRiesgo: 'Pada laptop, baterai lebih boros; Anda dapat kembali ke paket sebelumnya.',
    ajAppsFondoNombre: 'Aplikasi latar belakang',
    ajAppsFondoDetalle:
      'Mencegah aplikasi Store berjalan di latar belakang untuk akun Anda (efek terbatas di Windows 11, yang diatur per aplikasi).',
    ajAppsFondoRiesgo: 'Tanpa risiko; setiap aplikasi tetap berfungsi saat dibuka.',
    ajAnunciosBloqueoNombre: 'Iklan layar kunci',
    ajAnunciosBloqueoDetalle: 'Menghapus fakta, tip, dan iklan Windows Spotlight dari layar kunci.',
    ajAnunciosBloqueoRiesgo: 'Tanpa risiko; berhenti menampilkan promosi.',
    ajGrabacionNombre: 'Perekaman latar belakang (Game Bar)',
    ajGrabacionDetalle:
      'Menonaktifkan perekaman latar belakang Game Bar (Xbox DVR) yang memakai CPU dan disk.',
    ajGrabacionRiesgo: 'Tanpa risiko; Anda masih bisa merekam secara manual.',
    ajExtensionesNombre: 'Tampilkan ekstensi file',
    ajExtensionesDetalle: 'Menampilkan ekstensi semua file (.exe, .txt…) di File Explorer.',
    ajExtensionesRiesgo: 'Tanpa risiko; membantu mengenali file dan menghindari tipuan.',
    crearPuntoEtiqueta: 'Buat titik pemulihan sebelum menerapkan',
    crearPuntoNota:
      'Windows akan meminta izin dua kali: sekali untuk titik pemulihan dan sekali untuk menerapkan perubahan.',
    bateriaNota:
      'Untuk menghemat baterai, “Kinerja tinggi” dibiarkan tidak tercentang; centang jika komputer tersambung ke listrik.',
    puntoRecienteTitulo: 'Sudah ada titik pemulihan terbaru',
    puntoRecienteMsg:
      'Windows sudah membuat titik pemulihan dalam 24 jam terakhir dan tidak membuat yang baru secepat itu. Anda dapat menerapkan perubahan menggunakan titik terbaru.',
    puntoUsarlo: 'Terapkan dengan itu',
    puntoApagadaTitulo: 'Perlindungan Sistem dimatikan',
    puntoApagadaMsg:
      'Titik pemulihan tidak dapat dibuat karena Perlindungan Sistem dimatikan. Anda dapat menyalakannya sendiri di Windows, atau menerapkan perubahan tanpa titik.',
    puntoFalloTitulo: 'Titik pemulihan tidak dapat dibuat',
    puntoFalloMsg:
      'Windows tidak dapat membuat titik pemulihan. Anda dapat mencoba lagi nanti atau menerapkan perubahan tanpa titik.',
    aplicarSinPunto: 'Terapkan tanpa titik',
  },
  inicio: {
    titulo: 'Program saat mulai',
    intro:
      'Program yang berjalan bersama Windows di akun Anda. Menonaktifkan salah satunya tidak menghapus atau menghilangkan apa pun: Windows hanya berhenti menjalankannya, dan «Urungkan» mengembalikannya seperti semula.',
    guiaTitulo: 'Cara kerjanya dan apa yang TIDAK diubah',
    guia1:
      'Anda akan melihat program saat mulai AKUN Anda (bukan seluruh komputer). Gunakan sakelar masing-masing untuk menonaktifkan atau mengaktifkannya kembali.',
    guia2:
      'Tidak memerlukan izin administrator: hanya mengubah status saat mulai akun pengguna Anda sendiri.',
    guia3:
      'Program atau pintasannya tidak pernah dihapus: hanya menandai apakah Windows harus menjalankannya, sama seperti Pengelola Tugas.',
    guia4: '«Urungkan» memulihkan keadaan persis sebelum perubahan terakhir Anda.',
    guia5:
      'Entri keamanan (antivirus, Keamanan Windows) tidak dapat dinonaktifkan. Driver perangkat (audio, tombol, panel sentuh) ditampilkan dengan peringatan.',
    cargando: 'Membaca program saat mulai…',
    vacio: 'Tidak ada program saat mulai di akun Anda.',
    ubicRun: 'Akun (registri)',
    ubicRun32: 'Akun (registri, 32-bit)',
    ubicCarpeta: 'Folder Startup',
    estadoHabilitado: 'Aktif',
    estadoDeshabilitado: 'Nonaktif',
    etiquetaSeguridad: 'Keamanan',
    etiquetaControlador: 'Driver',
    avisoSeguridad: 'Entri keamanan: tidak dapat dinonaktifkan.',
    avisoOem:
      'Ini driver perangkat; menonaktifkannya dapat memengaruhi audio, tombol, atau panel sentuh.',
    necesitaAdmin: 'Perlu administrator',
    deshabilitar: 'Nonaktifkan',
    habilitar: 'Aktifkan',
    deshacer: 'Urungkan',
    recargar: 'Muat ulang',
    deshacerTitulo: 'Urungkan perubahan terakhir',
    deshacerMensaje: 'Keadaan saat mulai sebelumnya dari entri ini akan dipulihkan:',
    deshacerNada: 'Tidak ada perubahan untuk diurungkan.',
    hechoOk: 'Perubahan diterapkan.',
    deshechoOk: 'Keadaan sebelumnya dipulihkan.',
    omitidosNota:
      'Entri yang sudah tidak ada, sudah dalam keadaan itu, atau merupakan entri keamanan dilewati.',
    aislado: 'Di lingkungan terisolasi, program saat mulai hanya-baca.',
    error: 'Operasi tidak dapat diselesaikan.',
  },
  fichaInicio: {
    nombre: 'Program saat mulai',
    descripcion:
      'Nonaktifkan apa yang berjalan bersama Windows di akun Anda, secara dapat diurungkan.',
  },
  apps: {
    titulo: 'Aplikasi Windows',
    intro:
      'Hapus aplikasi Microsoft Store yang tidak Anda gunakan (seperti Copilot) dari akun Anda. Hanya memengaruhi pengguna Anda dan tidak memerlukan administrator. Perhatian: tidak ada urungkan; untuk memulihkannya, instal ulang dari Microsoft Store.',
    guiaTitulo: 'Cara kerjanya dan apa yang TIDAK disentuh',
    guia1: 'Centang aplikasi yang ingin dihapus lalu klik «Hapus». Semua dimulai tanpa centang.',
    guia2:
      'Hanya memengaruhi pengguna ANDA (bukan seluruh komputer) dan TIDAK meminta administrator.',
    guia3:
      'Hanya aplikasi Microsoft Store yang dikenal yang ditawarkan. Tidak pernah Store itu sendiri, browser, komponen sistem, atau apa pun yang ditandai Windows sebagai tidak dapat dihapus.',
    guia4:
      'TIDAK ada urungkan otomatis: untuk memulihkan aplikasi, instal ulang dari Microsoft Store (ada tautan jika diketahui).',
    guia5:
      'Hanya menghapus salinan di akun Anda: tidak menyentuh akun lain, sistem, atau keamanan.',
    cargando: 'Membaca aplikasi yang terinstal…',
    vacio: 'Tidak ada aplikasi dari daftar yang terinstal di akun Anda.',
    desinstalar: 'Hapus',
    recargar: 'Muat ulang',
    reinstalar: 'Instal ulang dari Microsoft Store',
    buscarTienda: 'Cari di Microsoft Store',
    hechoOk: 'Aplikasi dihapus.',
    fallidasNota: 'Beberapa tidak dapat dihapus.',
    aislado: 'Di lingkungan terisolasi, aplikasi bersifat hanya-baca.',
    error: 'Operasi tidak dapat diselesaikan.',
    ningunaSel: 'Centang setidaknya satu aplikasi.',
  },
  fichaApps: {
    nombre: 'Aplikasi Windows',
    descripcion: 'Hapus aplikasi Store yang tidak Anda gunakan dari akun Anda, seperti Copilot.',
  },
  servidoresDns: {
    titulo: 'Server DNS',
    intro:
      'Ganti server DNS komputer Anda ke yang terkenal (Cloudflare, Google, atau Quad9), atau biarkan otomatis. Pilih penyedia dan koneksi jaringan yang akan diterapkan. Anda bisa kembali dengan «Urungkan».',
    guiaTitulo: 'Cara kerjanya dan apa yang tidak disentuh',
    guia1:
      'Pilih penyedia DNS dan centang koneksi jaringan yang diinginkan, lalu tekan «Terapkan».',
    guia2:
      'DNS seperti buku alamat internet: mengubah nama (contoh.com) menjadi alamat. Menggantinya bisa membuat penjelajahan lebih cepat atau lebih privat.',
    guia3:
      'Hanya penyedia terkenal dan alamat tetapnya yang ditawarkan: Anda tidak pernah mengetik alamat secara manual. Hanya koneksi nyata dan aktif yang tampil, bukan VPN atau adapter virtual.',
    guia4:
      '«Otomatis (DHCP)» mengembalikan DNS dari router Anda. «Urungkan» memulihkan persis keadaan sebelum perubahan terakhir.',
    guia5:
      'Perubahan meminta izin administrator di jendela Windows. Keadaan sebelumnya disimpan dulu agar bisa diurungkan.',
    cargando: 'Membaca koneksi jaringan…',
    vacio: 'Tidak ada koneksi jaringan fisik yang aktif.',
    proveedor: 'Penyedia DNS',
    interfaces: 'Koneksi jaringan',
    actual: 'Saat ini:',
    personalizado: 'khusus',
    aplicar: 'Terapkan',
    deshacer: 'Urungkan',
    recargar: 'Segarkan',
    hechoOk: 'Server DNS diganti.',
    deshechoOk: 'DNS dipulihkan ke keadaan sebelumnya.',
    aislado: 'Di lingkungan terisolasi, server DNS hanya-baca.',
    fallo: 'Perubahan tidak dapat diselesaikan.',
    sinProveedor: 'Pilih penyedia DNS.',
    ningunaSel: 'Centang setidaknya satu koneksi jaringan.',
    accesoAConsulta: 'Lihat DNS sebuah domain',
    accesoDesdeConsulta: 'Ganti server DNS komputer',
  },
  ficha: {
    nombre: 'Optimalkan Windows',
    descripcion:
      'Pengaturan privasi, performa, dan layanan yang dapat dikembalikan, dengan “Urungkan”.',
  },
  fichaServidoresDns: {
    nombre: 'Server DNS',
    descripcion: 'Ganti DNS komputer ke Cloudflare, Google, atau Quad9, atau biarkan otomatis.',
  },
};
