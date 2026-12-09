import type { TextosQ5b } from './es';

/** Ronda Q5b (id): Agregar un servicio, phpMyAdmin e IA › Local. Misma forma que `es.ts`. */
export const q5bId: TextosQ5b = {
  agregar: {
    titulo: 'Tambah layanan',
    descripcion: 'Ini yang belum Anda instal. Pilih versi lalu tekan Instal.',
    otraVersion: 'Versi lain atau ganti versi?',
    irVersiones: 'Buka Versi',
    todoInstalado: 'Semua layanan yang tersedia sudah terinstal.',
    paraQue: {
      nginx: 'Menampilkan situs Anda di browser. Server web yang direkomendasikan.',
      php: 'Menjalankan proyek berbasis PHP, seperti Laravel atau WordPress.',
      apache: 'Server web lain; berguna jika proyek memakai file .htaccess.',
      mysql: 'Menyimpan data proyek Anda; basis data yang paling umum dipakai dengan PHP.',
      mariadb: 'Alternatif bebas untuk MySQL; cocok untuk hampir semua proyek yang sama.',
      postgresql: 'Basis data canggih, banyak dipakai dengan Laravel, Django, dan Node.',
      redis: 'Memori cepat untuk cache, sesi, dan antrean tugas.',
      mongodb: 'Basis data dokumen, untuk proyek yang menyimpan data bergaya JSON.',
      mongosh: 'Terminal untuk menelusuri dan mengelola MongoDB.',
      mailpit: 'Menangkap email proyek tanpa benar-benar mengirimnya. Direkomendasikan.',
      smtp4dev: 'Kotak masuk uji untuk email proyek, dengan jendela sendiri.',
      inbucket: 'Kotak masuk uji untuk email proyek, lewat browser.',
      papercut: 'Kotak masuk uji untuk email proyek, untuk Windows.',
      ollama: 'Menjalankan model AI di komputer Anda, tanpa internet atau akun.',
      meilisearch: 'Pencarian cepat untuk proyek Anda (misalnya dengan Laravel Scout).',
      cloudflared: 'Memberi proyek alamat publik sementara untuk ditunjukkan ke orang lain.',
      ngrok: 'Sama, dengan akun ngrok Anda: alamat publik untuk uji coba atau berbagi.',
    },
  },
  pma: {
    abrir: 'Buka phpMyAdmin',
    encenderMotor: 'Nyalakan MySQL atau MariaDB untuk membuka phpMyAdmin.',
    sinProyectos: 'Belum ada proyek yang memakai basis data MySQL atau MariaDB.',
  },
  iaLocal: {
    cualUso: 'Pakai yang mana?',
    cualUsoOllama:
      'Ollama paling sederhana: berjalan di latar belakang dan direkomendasikan untuk memulai.',
    cualUsoLmStudio:
      'LM Studio adalah aplikasi dengan jendela sendiri dan model GGUF dari Hugging Face.',
    motores: 'Mesin AI lokal',
    estados: { encendido: 'Menyala', apagado: 'Mati', noInstalado: 'Belum terinstal' },
    irAOllama: 'Buka AI › Lokal › Ollama',
    irALmStudio: 'Buka AI › Lokal › LM Studio',
  },
};
