import type { TextosR11 } from './es';

/** Ronda del 11 de diciembre (id). Misma forma que `es.ts`. */
export const r11Id: TextosR11 = {
  pdf: {
    pistaEditar: 'Klik dua kali, Enter, atau satu klik jika sudah dipilih untuk mengedit teks',
    editarTexto: 'Edit teks',
    editarTextoAyuda:
      'Menulis pada teks atau catatan yang dipilih (juga dengan klik dua kali atau Enter)',
    cambiadoTitulo: 'PDF berubah di luar editor',
    cambiadoTexto: (nombre: string) =>
      `Program lain telah mengubah, memindahkan, atau menghapus ${nombre} sejak Anda membukanya di sini. Belum ada yang disimpan: jika Anda menggantinya sekarang, perubahan itu akan hilang.`,
    cambiadoOpciones:
      'Cara paling aman adalah menyimpan pekerjaan Anda sebagai salinan. «Muat ulang» mengambil isi yang sekarang ada di disk dan membuang yang Anda sunting di sini. «Tetap ganti» lebih dulu menyimpan salinan dari isi yang sekarang ada di disk.',
    cambiadoCopia: 'Simpan sebagai salinan…',
    cambiadoRecargar: 'Muat ulang',
    cambiadoReemplazar: 'Tetap ganti',
  },
  redes: {
    tipos: { wifi: 'Wi-Fi', ethernet: 'Kabel', otro: 'Jaringan lain' },
    recomendada: 'disarankan',
    sinSalida: 'tanpa akses internet',
    elegir: 'Komputer ini terhubung ke beberapa jaringan. Pilih jaringan yang juga dipakai ponsel.',
    consejo:
      'Ponsel harus berada di jaringan Wi-Fi yang sama dengan komputer ini (bukan data seluler atau jaringan tamu). Alamat VPN tidak ditawarkan: ponsel tidak dapat menjangkaunya.',
  },
  disco: {
    progreso: (hechas: number, total: number) => `${hechas} dari ${total} kategori sudah diperiksa`,
    encontrado: (x: string) => `Ditemukan sejauh ini: ${x}`,
    detenerYVer: 'Hentikan dan lihat yang ditemukan',
    incompleto:
      'Pencarian belum selesai: yang ditampilkan adalah hasil sejauh ini. «Opsi pembersihan lainnya» memeriksa semuanya.',
  },
  sandbox: {
    intro:
      'Windows Sandbox adalah Windows sekali pakai di dalam komputer Anda: coba penginstal, skrip, atau berkas yang meragukan, dan saat ditutup, semua yang terjadi di dalamnya dihapus.',
    comprobar: 'Periksa lagi',
    comprobando: 'Memeriksa Windows Sandbox…',
    estados: {
      disponible: 'Siap digunakan',
      'no-activada': 'Belum diaktifkan',
      'reinicio-pendiente': 'Perlu mulai ulang',
      'virtualizacion-apagada': 'Virtualisasi nonaktif',
      'edicion-home': 'Tidak termasuk dalam Windows Home',
      'no-windows': 'Hanya di Windows',
    },
    motivos: {
      'no-windows': 'Windows Sandbox hanya ada di Windows.',
      'edicion-home':
        'Windows Sandbox hanya tersedia di Windows Pro, Enterprise, dan Education. Komputer Anda menggunakan Windows Home, sehingga tidak dapat diaktifkan di sini.',
      'no-activada':
        'Windows Sandbox sudah termasuk dalam Windows Anda, tetapi fiturnya belum diaktifkan. Anda dapat mengaktifkannya dari Alat › Windows Sandbox.',
      'reinicio-pendiente':
        'Windows Sandbox sudah diaktifkan: komputer perlu dimulai ulang agar dapat digunakan.',
      'virtualizacion-apagada':
        'Virtualisasi prosesor nonaktif di BIOS/UEFI, padahal Windows Sandbox membutuhkannya.',
    },
    irActivar: 'Aktifkan di Alat',
    homeTitulo: 'Windows Home tidak menyertakan Windows Sandbox',
    homeTexto:
      'Microsoft hanya menyertakannya di Windows Pro, Enterprise, dan Education. Tidak ada yang bisa diaktifkan di Home: untuk menggunakannya, Anda perlu beralih ke Windows Pro.',
    verHomeAPro: 'Lihat «Home ke Pro»',
    activarTitulo: 'Aktifkan Windows Sandbox',
    activarIntro:
      'Windows Anda sudah menyertakannya, tetapi dalam keadaan nonaktif. WolfCore Dev mengaktifkannya dengan DISM, alat resmi Windows: Windows akan meminta izin administrator sekali, lalu komputer perlu dimulai ulang.',
    activar: 'Aktifkan Windows Sandbox',
    activando: 'Mengaktifkan fitur (bisa memakan waktu beberapa menit)…',
    dlgTitulo: 'Aktifkan Windows Sandbox?',
    dlgOrden: 'Perintah berikut akan dijalankan dengan izin administrator:',
    dlgEfecto:
      'Perintah ini hanya mengaktifkan fitur «Windows Sandbox»; tidak ada hal lain yang berubah. Untuk menggunakannya, komputer perlu dimulai ulang, dan mulai ulang tidak pernah dilakukan otomatis.',
    dlgEntiendo: 'Saya mengerti bahwa Windows akan meminta izin administrator',
    dlgBoton: 'Aktifkan',
    resActivado:
      'Windows Sandbox telah diaktifkan. Mulai ulang komputer Anda untuk mulai menggunakannya.',
    resCancelado: 'Izin administrator dibatalkan. Tidak ada yang diubah.',
    resTiempo: 'Izin administrator tidak dijawab tepat waktu. Tidak ada yang diubah.',
    resFallo:
      'Windows tidak dapat mengaktifkan fitur ini. Langkah-langkah di bawah menjelaskan apa yang terjadi.',
    reinicioTitulo: 'Mulai ulang komputer',
    reinicioTexto:
      'Windows menyelesaikan pemasangan Windows Sandbox saat dimulai ulang. Simpan pekerjaan Anda dulu; setelah itu, kembali ke sini: statusnya akan terdeteksi otomatis.',
    reiniciarAhora: 'Mulai ulang sekarang…',
    masTarde: 'Mulai ulang nanti',
    recordatorio:
      'Setelah komputer dimulai ulang, kembali ke alat ini: Windows Sandbox sudah siap.',
    programado: 'Komputer akan dimulai ulang dalam satu menit.',
    horaReinicio: 'Waktu mulai ulang:',
    cancelarReinicio: 'Batalkan mulai ulang',
    reinicioCancelado: 'Mulai ulang dibatalkan.',
    dlgReinicioTitulo: 'Mulai ulang komputer sekarang?',
    dlgReinicioTexto:
      'Komputer akan dimulai ulang dalam 60 detik. Simpan pekerjaan Anda; Anda dapat membatalkannya dari sini sebelum waktunya tiba.',
    dlgReinicioBoton: 'Mulai ulang dalam 60 detik',
    virtTexto:
      'Aktifkan virtualisasi di BIOS/UEFI komputer Anda (biasanya bernama Intel VT-x, AMD-V, atau SVM), lalu periksa lagi.',
    usarTitulo: 'Apa yang ingin Anda buka?',
    vacio: 'Windows kosong',
    vacioAyuda: 'Tanpa folder Anda: untuk mengunduh dan mencoba sesuatu dari nol.',
    conCarpeta: 'Dengan folder Anda',
    conCarpetaAyuda: 'Folder terlihat di dalam Sandbox; secara default, hanya-baca.',
    elegirCarpeta: 'Pilih folder…',
    cambiarCarpeta: 'Ganti…',
    escritura: 'Izinkan Sandbox mengubah folder',
    avisoEscritura:
      'Dengan akses tulis, apa pun yang Anda jalankan di dalam dapat mengubah atau menghapus berkas di folder itu pada komputer Anda. Biarkan hanya-baca kecuali Anda membutuhkannya.',
    dondeEsta:
      'Di dalam, folder muncul di Desktop dengan nama «Carpeta» (nama folder di dalam Sandbox).',
    abrir: 'Buka Windows Sandbox',
    faltaCarpeta: 'Pilih folder terlebih dahulu.',
    confirmarVacio: 'Windows sekali pakai akan dibuka tanpa folder Anda.',
    confirmarCarpeta: (carpeta: string) =>
      `Windows sekali pakai akan dibuka dengan folder «${carpeta}» dalam mode hanya-baca.`,
    confirmarCarpetaEscritura: (carpeta: string) =>
      `Windows sekali pakai akan dibuka dengan folder «${carpeta}» DENGAN AKSES TULIS: apa pun yang Anda jalankan di dalam dapat mengubahnya.`,
  },
  chat: {
    irAlFinal: 'Ke bagian akhir',
    irAlFinalNuevos: (n: number) => `Ke bagian akhir: ${n} pesan baru`,
  },
};
