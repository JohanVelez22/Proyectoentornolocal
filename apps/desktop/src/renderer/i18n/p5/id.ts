import type { TextosP5 } from './es';

/** P5, perfiles de uso (id). Misma forma que `es.ts`. */
export const p5Id: TextosP5 = {
  titulo: 'Profil penggunaan',
  descripcion:
    'Pilih seberapa banyak yang ingin Anda lihat. Profil hanya menampilkan atau menyembunyikan modul menu dan alat: tidak ada yang dihapus dan pencarian (Ctrl+K) menemukan semuanya.',
  pregunta: 'Seberapa banyak yang ingin Anda lihat?',
  notaAsistente:
    'Anda dapat mengubahnya kapan saja di Pengaturan › Profil penggunaan. Tidak ada yang dihapus dan Ctrl+K menemukan semuanya.',
  perfiles: {
    novato: {
      nombre: 'Pemula',
      texto: 'Saya baru mulai: hanya yang diperlukan untuk membuat dan membuka situs saya.',
    },
    intermedio: {
      nombre: 'Menengah',
      texto: 'Saya sudah membuat proyek: ditambah terowongan, debug, log, dan lebih banyak alat.',
    },
    experto: {
      nombre: 'Ahli',
      texto: 'Saya ingin semuanya: semua modul dan semua alat.',
    },
    personalizado: {
      nombre: 'Kustom',
      texto: 'Anda yang menentukan apa yang terlihat, kotak demi kotak.',
    },
  },
  personalizar: 'Pilih apa yang terlihat',
  resumen: (modulos: number, herramientas: number) =>
    `${modulos} modul dan ${herramientas} alat terlihat`,
  modulos: 'Modul menu',
  herramientas: 'Alat',
  siempreVisible: 'Selalu terlihat',
  motivoEsencial: 'Penting untuk memakai aplikasi: tidak dapat disembunyikan.',
  notaPersonalizar: 'Saat Anda mencentang atau menghapus centang, profil Anda menjadi Kustom.',
  restablecer: 'Atur ulang',
  restablecerAyuda: (perfil: string) => `Kembali ke profil ${perfil} dan membuang perubahan Anda.`,
  mostrarOcultar: 'Tampilkan atau sembunyikan alat',
  ocultasEnPerfil: (n: number) =>
    n === 1 ? '1 alat tersembunyi di profil Anda' : `${n} alat tersembunyi di profil Anda`,
  ocultoEnPerfil: 'Tersembunyi di profil Anda',
  mostrarEnMenu: (nombre: string) => `Tampilkan “${nombre}” di menu`,
  mostrarEnHerramientas: (nombre: string) => `Tampilkan “${nombre}” di Alat`,
  mostrar: 'Tampilkan',
  errorGuardar: 'Profil tidak dapat disimpan',
};
