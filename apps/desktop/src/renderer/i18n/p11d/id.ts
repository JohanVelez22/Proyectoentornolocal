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
};
