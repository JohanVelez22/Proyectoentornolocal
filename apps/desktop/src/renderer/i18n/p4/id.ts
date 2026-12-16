import type { TextosP4 } from './es';

/** P4b (id). Misma forma que `es.ts`. */
export const p4Id: TextosP4 = {
  alarma: {
    titulo: 'Pengingat',
    mas: (n: number) => `+${n} lagi`,
    silenciar: 'Bisukan',
    cerrar: 'Tutup',
    cerrarAyuda: 'Tutup jendela (pengingat tetap tertunda di Agenda)',
    nuevaHora: 'Waktu baru',
    aplazar: 'Jadwalkan ulang',
    volver: 'Kembali',
    hecho: 'Selesai',
    posponer: (m: number) => `Tunda ${m} mnt`,
    otraHora: 'Waktu lain',
    fallo: 'Tidak dapat dilakukan. Coba dari Agenda.',
    horaInvalida: 'Pilih tanggal dan jam yang akan datang.',
  },
  historial: {
    titulo: 'Riwayat percakapan',
    buscar: 'Cari di riwayat',
    sinResultados: 'Tidak ada percakapan yang cocok.',
    borrarTitulo: 'Hapus percakapan',
    borrarTexto: (titulo: string) => `Hapus “${titulo}”? Tindakan ini tidak dapat dibatalkan.`,
    borrar: 'Hapus',
    cancelar: 'Batal',
  },
  temas: {
    marcar: 'Tandai sebagai favorit',
    quitar: 'Hapus dari favorit',
    lleno: 'Anda sudah punya 6 favorit: hapus satu untuk menandai yang lain',
  },
  recordatorio: {
    previoTitulo: 'Pengingat segera tiba',
    falta: (min: number): string =>
      min >= 1440 ? 'Tinggal 1 hari' : min >= 60 ? 'Tinggal 1 jam' : 'Tinggal 10 menit',
    motivo: 'Alasan',
    motivoMarcador: 'Untuk apa (opsional)',
    avisosPrevios: 'Beri tahu sebelumnya',
    antes: (min: number): string =>
      min >= 1440 ? '1 hari sebelumnya' : min >= 60 ? '1 jam sebelumnya' : '10 menit sebelumnya',
    tono: 'Nada',
    probarTono: 'Coba',
  },
  avisos: {
    verEnGit: 'Lihat di Git',
    verActualizacion: 'Lihat pembaruan',
  },
  telegram: {
    accionAgenda: 'Membuat, mengubah, dan menghapus pengingat Agenda',
  },
  ajustes: {
    titulo: 'Riwayat, repositori, dan email',
    descripcion:
      'Apa yang disimpan dari percakapan Anda, apakah perubahan jarak jauh repositori Anda dipantau, dan apakah pemberitahuan penting juga dikirim lewat email.',
    historialTitulo: 'Riwayat percakapan',
    historial: 'Simpan riwayat Obrolan dan Zen-Pas',
    historialAyuda:
      'Disimpan di komputer ini, tanpa kunci maupun lampiran. Jika dimatikan, percakapan baru dilupakan saat aplikasi ditutup; yang sudah tersimpan tetap ada sampai Anda menghapusnya.',
    remotosTitulo: 'Perubahan jarak jauh di repositori',
    remotos: 'Beri tahu commit baru di remote',
    remotosAyuda:
      'Memeriksa (git fetch) proyek yang merupakan repositori dengan remote, dengan kredensial yang sudah dimiliki Git di komputer ini. Tidak mengubah berkas Anda.',
    cada: 'Periksa setiap',
    comprobar: 'Periksa sekarang',
    nunca: 'Belum pernah diperiksa.',
    ultima: (fecha: string) => `Pemeriksaan terakhir: ${fecha}.`,
    conCambios: (n: number) => `Proyek dengan commit baru: ${n}.`,
    sinCambios: 'Tidak ada commit baru.',
    correoTitulo: 'Pemberitahuan lewat email',
    correoAyuda:
      'Opsional. Mengirim lewat email versi baru WolfCore Dev, perubahan jarak jauh, dan pengingat, dengan penyedia SMTP dari layar Surat. Kata sandi tetap terenkripsi di penyedia itu.',
    correo: 'Kirim pemberitahuan lewat email',
    pausado:
      'Dijeda setelah beberapa kegagalan berturut-turut. Periksa penyedia dan kirim uji coba.',
    sinProveedores: 'Belum ada penyedia SMTP. Tambahkan satu di layar Surat.',
    abrirCorreo: 'Buka Surat',
    proveedor: 'Penyedia SMTP',
    faltaProveedor: 'Pilih penyedia',
    sinClave: 'Penyedia yang dipilih tidak memiliki kata sandi tersimpan. Simpan di layar Surat.',
    faltaPara: 'Tulis dan simpan email yang akan menerima pemberitahuan.',
    para: 'Kirim ke',
    paraMarcador: 'anda@contoh.com',
    paraInvalido: 'Tulis alamat email yang valid.',
    sinCambiosPara: 'Tidak ada perubahan untuk disimpan.',
    guardar: 'Simpan',
    guardado: 'Alamat disimpan.',
    categorias: {
      alarmas: 'Pengingat dan alarm',
      version: 'Versi baru WolfCore Dev',
      repos: 'Perubahan jarak jauh di repositori',
    },
    probar: 'Kirim uji coba',
    probarTitulo: 'Kirim email uji coba',
    probarTexto: (para: string) =>
      `Email uji coba akan dikirim ke ${para} dengan penyedia yang dipilih.`,
    probarEnviar: 'Kirim',
    probarOk: (para: string) => `Email uji coba dikirim ke ${para}.`,
    probarFallo: 'Uji coba tidak dapat dikirim',
    errorGuardar: 'Tidak dapat menyimpan',
  },
};
