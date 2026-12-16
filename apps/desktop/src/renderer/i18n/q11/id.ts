import type { TextosQ11 } from './es';

/** Ronda Q11 (id): modo «Hablar», regla del Chat y guardar código. Misma forma que `es.ts`. */
export const q11Id: TextosQ11 = {
  hablar: {
    boton: 'Bicara',
    abrir: 'Bercakap dengan suara',
    parar: 'Berhenti',
    pararAyuda: 'Akhiri percakapan suara (Esc)',
    region: 'Percakapan suara',
    estados: {
      escuchando: 'Mendengarkan…',
      transcribiendo: 'Mentranskripsi…',
      pensando: 'Berpikir…',
      hablando: 'Berbicara…',
    },
    pistas: {
      escuchando: 'Bicaralah kapan saja; saat Anda diam, pertanyaan dikirim.',
      transcribiendo: 'Mengubah suara Anda menjadi teks.',
      pensando: 'Menyiapkan jawaban. Bicaralah untuk menyela.',
      hablando: 'Bicaralah untuk menyela.',
    },
    manosLibres: 'Bebas genggam',
    manosLibresAyuda: 'Setelah jawaban selesai, otomatis mendengarkan lagi.',
    nivel: 'Level mikrofon',
    noEntendido: 'Saya tidak menangkapnya. Silakan ulangi.',
    detenido: {
      silencio: 'Tidak terdengar apa pun selama beberapa saat, jadi saya berhenti mendengarkan.',
      microfono:
        'Mikrofon tidak dapat digunakan. Pastikan sudah terhubung dan Windows mengizinkannya.',
      pausa: 'Baca pemberitahuan di layar lalu tekan Bicara lagi.',
      error: 'Percakapan suara berhenti karena kesalahan.',
    },
    sinTranscripcionTitulo: 'Suara ke teks belum ada',
    sinTranscripcionTexto:
      'Untuk berbicara dengan asisten, suara Anda harus diubah menjadi teks. Atur di AI › Suara; dengan model lokal berjalan tanpa internet.',
    configurar: 'Atur suara ke teks',
    vozSistema:
      'Jawaban memakai suara sistem. Untuk suara yang lebih alami, pilih suara neural di AI › Suara.',
    soloTexto: 'Komputer ini tidak punya suara untuk membaca keras: jawaban hanya tampil di layar.',
    cerrar: 'Tutup',
  },
  chat: {
    fueraDeNormas:
      'Pertanyaan ini di luar aturan Chat. Untuk bantuan dengan WolfCore Dev, tanyakan kepada Zen-Pas.',
    abrirZenPas: 'Buka Zen-Pas',
    guardarArchivo: 'Simpan sebagai file',
    guardarArchivoAyuda: 'Simpan kode ini ke file di komputer Anda',
    archivoGuardado: 'File tersimpan.',
    pegarAyuda: 'Tempel tangkapan layar dengan Ctrl+V atau seret file ke percakapan.',
  },
};
