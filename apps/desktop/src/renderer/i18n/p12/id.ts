/** Textos del pulido de la 0.3.0 (id); la forma de referencia es `p12/es.ts`. */
import type { p12Es } from './es';

export const p12Id: typeof p12Es = {
  codigos: {
    'bd.env_no_confiado':
      'Agar WolfCore Dev dapat mengubah .env, gunakan dulu “Percayai proyek ini” di kartu proyek. Atau ubah port secara manual.',
    'tuneles.sitio_no_confiable':
      '{dominio} belum tepercaya: gunakan “Percayai proyek ini” di kartu proyek sebelum memublikasikannya.',
    'proyectos.no_confiado':
      'Gunakan “Percayai proyek ini” di kartu proyek untuk menjalankan resep.',
    'reverb.no_confiado': 'Gunakan “Percayai proyek ini” di kartu proyek untuk menyalakan Reverb.',
    'tareas.sitio_no_confiado':
      'Gunakan “Percayai proyek ini” di kartu proyek untuk menjalankan tugas-tugasnya.',
    'tareas.receta_cambio':
      'Resep proyek berubah sejak Anda memercayainya: tinjau lalu gunakan “Percayai proyek ini” lagi.',
    'git.config_no_confiable':
      'Repositori membawa konfigurasi sendiri ({clave}) yang dapat menjalankan program di komputer ini. Jika Anda memercayainya, gunakan “Percayai proyek ini” di kartu proyek.',
  },
  confianza: {
    tareaNoConfiado:
      'Proyek tidak ditandai sebagai tepercaya: gunakan “Percayai proyek ini” agar tugas berjalan.',
    tunel:
      'Proyek ini belum tepercaya: gunakan “Percayai proyek ini” di kartunya agar dapat dipublikasikan.',
    pruebas: 'Proyek ini belum tepercaya: pengujiannya tidak dijalankan sampai Anda memercayainya.',
    casilla: 'Percayai proyek ini: jalankan langkah instalasinya',
    asistente:
      'Tinjau resep dan centang “Percayai proyek ini” di wizard agar dapat menjalankannya.',
    importados:
      'Tidak ada situs impor yang menjalankan resep sampai Anda menggunakan “Percayai proyek ini” di kartunya.',
  },
  wsl: {
    intro:
      'Pasang Oh My Zsh atau Oh My Bash di dalam distribusi WSL dan pilih temanya. Hanya blok bertanda yang ditulis ke .zshrc atau .bashrc Anda, dengan pratinjau dan salinan bertanggal. Jika tidak suka, “Kembali ke tampilan sebelumnya” mengembalikannya seperti semula.',
    volver: 'Kembali ke tampilan sebelumnya',
    volverTema: 'Tema “{tema}” akan kembali: tema yang Anda pakai sebelum perubahan terakhir.',
    volverSinTema:
      'Tema yang dipasang WolfCore Dev akan dihapus dan terminal akan tampil seperti sebelumnya.',
    volverConserva:
      'Hanya blok bertanda milik WolfCore Dev yang berubah: apa pun yang Anda tulis di berkas setelah itu tetap ada.',
    volverHecho: 'Selesai: terminal kembali ke tampilan sebelumnya.',
    volverPista: 'Jika tidak suka dengan perubahannya, gunakan “Kembali ke tampilan sebelumnya”.',
  },
  telnet: {
    ecoLocal:
      'Server ini tidak mengirim balik apa yang Anda ketik, jadi WolfCore Dev menampilkannya di layar. Perhatian: jika server meminta kata sandi, kata sandi itu juga akan terlihat saat diketik.',
  },
};
