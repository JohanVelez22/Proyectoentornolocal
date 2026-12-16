import type { TextosP7 } from './es';

/** P7 (id). Misma forma que `es.ts`. */
export const p7Id: TextosP7 = {
  codigos: {
    'herramientas.juego_solucion_bloqueada':
      'Solusi ditampilkan setelah {intentos} percobaan. Anda dapat meminta petunjuk lebih dulu.',
    'herramientas.juego_sin_confirmar':
      'Konfirmasikan sebelum menghapus progres: tindakan ini tidak dapat dibatalkan.',
  },
  ui: {
    modos: {
      editor: 'Editor bebas',
      guiados: 'Tantangan terpandu',
      repaso: 'Ulasan cepat',
    },
    editor: {
      sqlAyuda:
        'SQL dijalankan pada basis data SQLite sementara di memori, tidak pernah pada basis data asli Anda. Jika memerlukan tabel, buatlah di «Masukan standar».',
      goAyuda: 'Go dikompilasi sebelum dijalankan: pertama kali mungkin lebih lama.',
      compilacion: 'Program tidak berhasil dikompilasi. Berikut pesan kompilator:',
      instalar: 'Pasang',
      faltaSql: 'SQL memakai SQLite bawaan Python. Pasang Python untuk menggunakannya.',
      faltaBash:
        'Bash tidak dipasang dari WolfCore Dev: Bash disertakan dalam Git untuk Windows (git-scm.com). Pasang lalu buka kembali alat ini.',
    },
    intro:
      'Tulis program yang membaca masukan dan menuliskan jawabannya. Program dijalankan di komputer ini dengan setiap pengujian tantangan, dan keluarannya dibandingkan dengan yang diharapkan.',
    marcador: {
      aria: 'Progres Anda',
      puntos: 'Poin',
      racha: 'Rangkaian hari',
      mejor: 'Terbaik: {n}',
      retos: 'Tantangan terselesaikan',
      de: '{a} dari {b}',
      insignias: 'Lencana',
      faltan: '{n} poin lagi menuju {rango}',
      rangoMaximo: 'Peringkat tertinggi tercapai',
    },
    rangos: ['Pemula', 'Praktisi', 'Kompeten', 'Mahir', 'Master'],
    sonido: 'Suara saat tantangan terselesaikan',
    reiniciar: {
      boton: 'Hapus progres',
      titulo: 'Hapus semua progres?',
      texto:
        'Poin, rangkaian, lencana, dan tantangan terselesaikan akan dihapus. Tindakan ini tidak dapat dibatalkan.',
      confirmar: 'Hapus progres',
      cancelar: 'Batal',
      hecho: 'Progres dihapus.',
      motivo: 'Belum ada progres untuk dihapus.',
    },
    mapa: {
      lenguajes: 'Bahasa',
      aria: 'Tantangan {lenguaje}',
      niveles: {
        n1: 'Dasar',
        n2: 'Menengah',
        n3: 'Lanjutan',
      },
      estados: {
        superado: 'Terselesaikan',
        abierto: 'Tersedia',
        bloqueado: 'Terkunci',
      },
      nodo: 'Tantangan {n}: {titulo}. {estado}',
      sinInstalar: 'Belum terpasang',
    },
    reto: {
      cabecera: 'Tantangan {n} · {nivel}',
      puntos: '{n} poin',
      enIngles: 'Soal ini belum diterjemahkan ke bahasa Anda: ditampilkan dalam bahasa Inggris.',
      ejemplos: 'Contoh',
      datos: 'Data contoh',
      entrada: 'Masukan',
      esperado: 'Keluaran yang diharapkan',
      obtenido: 'Keluaran Anda',
      sinSalida: '(kosong)',
      editorAria: 'Kode tantangan',
      comprobar: 'Periksa',
      comprobando: 'Memeriksa…',
      detener: 'Hentikan',
      restablecer: 'Atur ulang kode',
      pista: 'Minta petunjuk ({n} dari {total})',
      sinPistas: 'Anda sudah melihat semua petunjuk tantangan ini.',
      pistaTitulo: 'Petunjuk {n}',
      pistaCoste: 'Setiap petunjuk mengurangi 20% poin tantangan.',
      verSolucion: 'Lihat solusi',
      solucion: 'Solusi',
      solucionMotivo: 'Tersedia setelah {n} percobaan.',
      solucionCoste:
        'Jika Anda melihat solusi sebelum menyelesaikannya, tantangan hanya memberi 10% poinnya.',
      usarSolucion: 'Salin ke editor',
      vacio: 'Tulis kode Anda sebelum memeriksa.',
      instaleMotivo: 'Pasang {lenguaje} untuk memeriksa tantangan ini.',
      atajo: 'Ctrl+Enter memeriksa',
      siguiente: 'Tantangan berikutnya',
      bloqueado: 'Selesaikan salah satu tantangan sebelumnya untuk membuka yang ini.',
    },
    resultado: {
      resumen: '{a} dari {b} pengujian lulus',
      superado: 'Tantangan terselesaikan',
      ganados: '+{n} poin',
      yaSuperado: 'Anda sudah menyelesaikan tantangan ini: poin tidak ditambahkan lagi.',
      compilacion: 'Program tidak berhasil dikompilasi',
      detenido: 'Pemeriksaan dihentikan. Tidak dihitung sebagai percobaan.',
      prueba: 'Pengujian {n}',
      oculta: 'tersembunyi',
      estados: {
        pasa: 'Benar',
        falla: 'Keluaran berbeda',
        error: 'Berakhir dengan galat',
        plazo: 'Waktu habis',
        detenido: 'Dihentikan',
        sin_ejecutar: 'Tidak dijalankan',
      },
      error: 'Galat',
      ocultaAyuda: 'Pengujian tersembunyi tidak menampilkan datanya: tinjau kasus batas pada soal.',
      nuevaInsignia: 'Lencana baru: {nombre}',
      subeRango: 'Peringkat baru: {nombre}',
    },
    insignias: {
      titulo: 'Lencana',
      obtenida: 'Diperoleh',
      pendiente: 'Belum diperoleh',
      lista: {
        primerReto: {
          nombre: 'Langkah pertama',
          como: 'Selesaikan tantangan pertama Anda.',
        },
        sinPistas: {
          nombre: 'Tanpa bantuan',
          como: 'Selesaikan 5 tantangan tanpa meminta petunjuk.',
        },
        alPrimero: {
          nombre: 'Sekali coba',
          como: 'Selesaikan 3 tantangan pada percobaan pertama.',
        },
        dificil: {
          nombre: 'Tantangan besar',
          como: 'Selesaikan tantangan tingkat lanjutan tanpa melihat solusi.',
        },
        poliglota: {
          nombre: 'Poliglot',
          como: 'Selesaikan tantangan dalam 3 bahasa berbeda.',
        },
        lenguajeCompleto: {
          nombre: 'Peta lengkap',
          como: 'Selesaikan semua tantangan dari satu bahasa.',
        },
        racha3: {
          nombre: 'Konsistensi',
          como: 'Selesaikan tantangan 3 hari berturut-turut.',
        },
        racha7: {
          nombre: 'Seminggu penuh',
          como: 'Selesaikan tantangan 7 hari berturut-turut.',
        },
        puntos100: {
          nombre: '100 poin',
          como: 'Capai 100 poin.',
        },
        puntos300: {
          nombre: '300 poin',
          como: 'Capai 300 poin.',
        },
      },
    },
    cargando: 'Memuat tantangan…',
  },
};
