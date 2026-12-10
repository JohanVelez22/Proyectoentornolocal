import type { TextosP2 } from './es';

/** Ronda del 11 de diciembre, P2 (id). Misma forma que `es.ts`. */
export const p2Id: TextosP2 = {
  motivos: {
    sinCambios: 'Tidak ada perubahan untuk disimpan.',
  },
  agentes: {
    quitarRegistro: 'Hapus pendaftaran',
    estados: {
      huerfano:
        'WolfCore Dev masih terdaftar di konfigurasinya dari instalasi sebelumnya. Instal untuk memakainya atau hapus pendaftarannya.',
      instalable: 'Diinstal dengan npm, memakai Node dari WolfCore Dev.',
      winget: 'Diinstal dengan winget, penginstal resmi Windows.',
      manual: 'Diinstal secara manual: panduan menjelaskan caranya.',
      sinConectar: 'Hubungkan agar dapat memakai alat WolfCore Dev.',
      conectado: 'Terhubung: memakai alat WolfCore Dev.',
    },
  },
  gestor: {
    compatibles:
      'Basis data SQL dibuka dengan Adminer (MySQL, MariaDB, dan PostgreSQL). phpMyAdmin, di Layanan, hanya membuka MySQL dan MariaDB.',
    sinGestor:
      'MongoDB tidak dibuka dengan pengelola web: Adminer dan phpMyAdmin hanya menangani basis data SQL. Gunakan mongosh atau MongoDB Compass.',
    instalarAdminer: 'Instal Adminer',
    instalarPhp: 'Instal PHP',
    encenderPhp: 'Nyalakan PHP',
    encenderMotor: (m: string) => `Nyalakan ${m}`,
    motivos: {
      faltaPhp:
        'Adminer berjalan dengan PHP: instal satu versi PHP untuk membuka basis data dari sini.',
      noInstalado:
        'Untuk membuka basis data dari sini, instal Adminer: hanya satu berkas dan tanpa pengaturan.',
      phpApagado: 'Adminer berjalan dengan PHP: nyalakan untuk membuka basis data.',
    },
  },
  ftp: {
    redLocalSi: 'Aktif: perangkat lain di jaringan Anda bisa terhubung selama server FTP menyala.',
    redLocalNo: 'Nonaktif: hanya komputer ini yang bisa terhubung (127.0.0.1).',
    porProyecto: 'Setiap proyek mengaktifkan aksesnya di Proyek.',
  },
  carga: {
    cargando: 'Memuat…',
    tarde: 'Ini memakan waktu lebih lama dari biasanya. Anda bisa menunggu atau membatalkan.',
  },
  disco: {
    ocupados: (u: string, p: number) => `${u} terpakai (${p}%)`,
  },
};
