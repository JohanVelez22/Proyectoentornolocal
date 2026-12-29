/** Textos del repositorio y de GitHub (P5) en indonesio; misma forma que es.ts. */
export const githubId = {
  codigos: {
    'git.destino_invalido':
      'Repositori jarak jauh berubah sejak pemeriksaan: periksa kembali sebelum menarik perubahan.',
    'git.sin_seguir_pisados':
      'Ada berkas yang belum dilacak dan akan tertimpa oleh pembaruan: pindahkan atau hapus sebelum menarik perubahan. Tidak ada yang diubah.',
    'git.subir_fallo': 'Tidak dapat mengirim: {detalle}',
    'agente.ruta': 'Jalur itu tidak valid di dalam proyek: {ruta}',
    'agente.secreto': '“{ruta}” menyimpan kunci: AI tidak membaca atau mengubahnya.',
    'agente.grande': '“{ruta}” terlalu besar untuk diedit dengan AI.',
    'agente.binario': '“{ruta}” bukan berkas teks UTF-8 dan dibiarkan apa adanya.',
    'agente.no_existe': '“{ruta}” tidak ditemukan di proyek.',
    'agente.no_se_pudo_escribir':
      'Tidak dapat menulis “{ruta}”. Pastikan tidak terbuka di program lain dan Anda punya izin.',
    'agente.sesion_no_existe': 'Percakapan itu sudah tidak ada. Mulai yang baru.',
    'agente.cambio_fuera':
      '“{ruta}” berubah di tempat lain, jadi tidak ada yang ditimpa. Minta lagi perubahannya.',
    'agente.peticion_vacia': 'Tulis apa yang ingin Anda ubah.',
    'agente.ocupado':
      'Sudah ada perubahan yang berjalan di proyek ini. Tunggu selesai atau hentikan.',
    'agente.proyecto_grande':
      'Proyek terlalu besar untuk disalin. Gunakan model AI alih-alih langganan.',
    'agente.asistente_cuota':
      '{agente} menyatakan kuota langganan Anda habis. Tunggu diperbarui atau pilih yang lain.',
    'agente.asistente_sesion':
      '{agente} perlu Anda masuk. Buka sekali di AI › Agen, masuk dengan akun Anda, lalu kembali.',
    'agente.asistente_fallo':
      '{agente} tidak dapat menyelesaikan. Pastikan terbuka dengan benar di AI › Agen lalu coba lagi.',
    'git.ruta_sin_cambios': 'Berkas itu sudah tidak memiliki perubahan: muat ulang daftar.',
    'git.deshacer_sin_confirmar': 'Konfirmasi sebelum mengurungkan perubahan.',
    'git.deshacer_sin_commits': 'Belum ada commit untuk kembali: simpan commit lebih dulu.',
    'git.deshacer_fallo': 'Perubahan tidak dapat diurungkan: {detalle}',
    'git.nada_que_recuperar': 'Tidak ada yang diurungkan untuk dipulihkan.',
    'git.recuperar_fallo':
      'Yang diurungkan tidak dapat dipulihkan (salinan tetap tersimpan): {detalle}',
    'github.repo_invalido':
      'Ketik repositori sebagai pemilik/nama atau tempel alamat github.com-nya.',
    'github.limite': 'GitHub meminta menunggu sebentar. Coba lagi dalam beberapa menit.',
    'github.repo_no_encontrado':
      'GitHub tidak menemukan repositori itu: periksa namanya atau apakah akun Anda dapat melihatnya.',
    'github.sin_permiso': 'GitHub tidak mengizinkan akun Anda melakukan itu di repositori ini.',
    'github.sin_respuesta': 'GitHub tidak merespons. Periksa koneksi internet Anda dan coba lagi.',
    'github.demasiados_repos':
      'Anda sudah mengikuti {maximo} repositori, batas maksimum: berhentilah mengikuti salah satunya dulu.',
    'github.respuesta_invalida': 'Tulis balasan sebelum mengirimnya (maksimal 20.000 karakter).',
    'github.confirmar_respuesta': 'Konfirmasikan bahwa Anda ingin mengirim balasan di GitHub.',
    'github.gh_no_instalado': 'GitHub CLI (gh) belum terpasang: pasang terlebih dahulu.',
    'github.sesion_en_curso': 'Proses masuk ke GitHub sedang berlangsung.',
    'github.sesion_fallo': 'Proses masuk ke GitHub tidak dapat diselesaikan. Silakan coba lagi.',
    'github.sesion_caducada': 'Kode kedaluwarsa sebelum diotorisasi. Minta kode baru.',
    'github.sin_sesion': 'Masuk ke GitHub terlebih dahulu.',
    'github.cerrar_sesion_fallo': 'Tidak dapat keluar dari GitHub.',
    'github.url_no_permitida': 'Hanya alamat https://github.com yang dibuka.',
    'github.hilo_invalido': 'Notifikasi GitHub tidak valid.',
    'github.marcar_fallo': 'Tidak dapat menandai sebagai sudah dibaca di GitHub.',
    'github.nombre_invalido': 'Nama repositori hanya boleh berisi huruf, angka, “.”, “-”, dan “_”.',
    'github.ya_tiene_remoto':
      'Proyek sudah memiliki repositori jarak jauh: tidak perlu dipublikasikan.',
    'github.dentro_de_otro_repo':
      'Folder berada di dalam repositori git lain: publikasikan dari folder utama.',
    'github.remoto_no_vacio':
      'Repositori {nombre} sudah ada dan tidak kosong: tidak ada yang diunggah. Pilih nama lain.',
    'github.publicar_bloqueado':
      'Ditemukan {cantidad} berkas atau data sensitif: tidak ada yang diunggah.',
    'github.demasiados_archivos':
      'Ada lebih dari {maximo} berkas: periksa .gitignore (apakah node_modules atau vendor terlewat?).',
    'github.sin_archivos': 'Pilih setidaknya satu berkas untuk diunggah.',
    'github.archivo_no_permitido':
      'Salah satu berkas yang dipilih tidak dapat diunggah lagi: periksa kembali.',
    'github.sin_identidad':
      'Git tidak tahu siapa yang menandatangani commit: atur nama dan email Anda di git (user.name dan user.email).',
    'github.confirmar_publico':
      'Konfirmasi bahwa siapa pun dapat melihat kode sebelum mempublikasikannya secara terbuka.',
    'github.publicar_fallo':
      'Tidak dapat mempublikasikan ke GitHub. Periksa koneksi Anda dan coba lagi; tidak ada yang dipaksakan.',
    'github.publicar_en_curso': 'Publikasi sedang berlangsung.',
  },
  tipoAviso: 'Aktivitas GitHub (PR, komentar, issue, dan tinjauan)',
  ui: {
    conexion: {
      iniciarSesion: 'Masuk ke GitHub',
      cerrarSesion: 'Keluar',
      conectadoComo: (usuario: string) => `Masuk sebagai @${usuario}`,
      preparando: 'Menyiapkan proses masuk…',
      codigoTitulo: 'Masukkan kode ini di GitHub',
      copiarYAbrir: 'Salin kode dan buka GitHub',
      codigoCopiado: 'Kode disalin. Tempelkan di halaman GitHub.',
      codigoAyuda:
        'github.com/login/device akan dibuka. Masuklah dengan cara yang Anda inginkan (kata sandi, Google, passkey, atau verifikasi dua langkah) lalu tempelkan kode. Jendela ini akan diperbarui otomatis.',
      vence: (hora: string) => `Kode kedaluwarsa pada pukul ${hora}.`,
      esperando: 'Menunggu Anda memberikan otorisasi di GitHub…',
      permisos: (lista: string) =>
        `Izin yang diminta GitHub CLI: ${lista}. Token disimpan di penyimpanan kredensial sistem; WolfCore Dev tidak pernah melihatnya.`,
      cancelado: 'Proses masuk dibatalkan.',
      conectado: (usuario: string) => `Selesai: masuk sebagai @${usuario}.`,
      cerrarTitulo: 'Keluar dari GitHub?',
      cerrarTexto:
        'GitHub CLI akan melupakan sesi Anda di komputer ini. Anda dapat masuk lagi kapan saja.',
      sesionCerrada: 'Sesi GitHub ditutup.',
      alternativaToken:
        'Jika Anda tidak ingin memakai GitHub CLI, Anda dapat menyimpan token (disimpan terenkripsi).',
    },
    repositorio: {
      boton: 'Lihat repositori',
      titulo: (nombre: string) => `Repositori ${nombre}`,
      pestanaGrafo: 'Cabang dan riwayat',
      pestanaCambios: 'Perubahan',
      actualizar: 'Muat ulang',
      cargando: 'Membaca repositori…',
      sinCommits: 'Belum ada commit di repositori ini.',
      truncado: (n: number) => `Menampilkan ${n} commit terakhir.`,
      diagrama: 'Diagram cabang',
      leyenda: {
        head: 'HEAD (posisi Anda saat ini)',
        local: 'Cabang lokal',
        remota: 'Cabang jarak jauh',
        etiqueta: 'Tag',
        fusion: 'Merge',
      },
      ramasTitulo: 'Cabang lokal',
      sigueA: (upstream: string) => `melacak ${upstream}`,
      sinUpstream: 'tanpa cabang jarak jauh',
      porSubir: (n: number) => `${n} commit menunggu di-push`,
      porTraer: (n: number) => `${n} commit menunggu ditarik`,
      desaparecida: 'cabang jarak jauh sudah tidak ada',
      actual: 'saat ini',
      ramasRemotasTitulo: 'Cabang yang hanya ada di remote',
      soloRemota: 'hanya di remote',
      commitDe: (autor: string, fecha: string) => `${autor} · ${fecha}`,
      sinCambios: 'Tidak ada perubahan: semuanya sudah tersimpan.',
      zonas: {
        conflicto: 'Berkonflik',
        preparado: 'Disiapkan untuk commit',
        sinPreparar: 'Belum disiapkan',
        sinSeguir: 'Belum dilacak (baru)',
      },
      estados: {
        A: 'ditambahkan',
        M: 'diubah',
        D: 'dihapus',
        R: 'diganti nama',
        C: 'disalin',
        T: 'tipe berubah',
        '?': 'baru',
        U: 'berkonflik',
      },
      cambiosTruncados: (n: number) => `Menampilkan ${n} berkas pertama.`,
      elegirArchivo: 'Pilih berkas untuk melihat perubahannya.',
      binario: 'Berkas biner: tidak dapat ditampilkan.',
      sensible: 'Berkas berisi kredensial: isinya tidak ditampilkan demi keamanan.',
      diffTruncado: 'Perubahannya sangat panjang: hanya bagian awal yang ditampilkan.',
      renombradoDesde: (origen: string) => `sebelumnya: ${origen}`,
    },
    actualizar: {
      titulo: 'Perbarui dari repositori',
      comprobando: 'Memeriksa repositori jarak jauh…',
      alDia: (upstream: string) => `Sudah terbaru: tidak ada perubahan baru di ${upstream}.`,
      avance: (n: number, upstream: string) =>
        `Ada ${n} commit baru di ${upstream}. Commit akan ditarik dengan fast-forward, tanpa menyentuh berkas Anda.`,
      yMas: (n: number) => `dan ${n} lagi`,
      divergida: (adelante: number, atras: number) =>
        `Cabang Anda dan cabang jarak jauh memiliki commit yang berbeda (${adelante} milik Anda dan ${atras} di jarak jauh). Tidak dapat maju tanpa merge: selesaikan dengan git. Tidak ada yang diubah.`,
      cambiosLocales: (n: number) =>
        `Ada ${n} berkas dengan perubahan yang belum disimpan. Simpan (commit) atau buang sebelum menarik perubahan. Tidak ada yang diubah.`,
      sinUpstream:
        'Cabang ini tidak melacak cabang jarak jauh mana pun: tidak ada sumber untuk menarik perubahan.',
      sinRama: 'Repositori berada pada commit lepas (tanpa cabang): tidak ada yang perlu ditarik.',
      traer: (n: number) => `Tarik ${n} commit`,
      nota: 'Tidak ada yang pernah dipaksakan: hanya maju jika tidak ada konflik.',
    },
    publicar: {
      sugerencia: 'Proyek ini belum ada di GitHub.',
      boton: 'Publikasikan ke GitHub',
      titulo: 'Publikasikan ke GitHub',
      intro:
        'Buat repositori GitHub dari proyek ini. Sebelum apa pun diunggah, akan diperiksa apakah ada kata sandi, kunci, atau data sensitif lainnya.',
      conectarPrimero: 'Untuk mempublikasikan, hubungkan dulu akun GitHub Anda.',
      nombre: 'Nama repositori',
      nombreAyuda: 'Huruf, angka, “.”, “-”, dan “_”.',
      visibilidad: 'Visibilitas',
      privado: 'Privat (disarankan)',
      privadoAyuda: 'Hanya Anda dan orang yang Anda undang yang dapat melihatnya.',
      publico: 'Publik',
      publicoAyuda: 'Siapa pun di internet dapat melihat kodenya.',
      publicoTitulo: 'Publikasikan kode secara terbuka?',
      publicoTexto:
        'Siapa pun di internet dapat melihat, mengunduh, dan menyalin seluruh kode yang Anda unggah. Pastikan tidak ada data pribadi. Apakah Anda yakin ingin menjadikannya publik?',
      publicoSi: 'Ya, jadikan publik',
      publicoNo: 'Tetap privat',
      revisando: 'Memeriksa proyek…',
      revisar: 'Periksa lagi',
      archivosTitulo: 'Berkas yang akan diunggah',
      elegidos: (n: number, total: number) => `${n} dari ${total} dipilih`,
      elegirTodo: 'Pilih semua',
      quitarTodo: 'Hapus semua pilihan',
      conHistorial:
        'Proyek sudah memiliki riwayat: commit-nya akan diunggah apa adanya. Untuk menghapus berkas dari riwayat, lakukan dengan git sebelum mempublikasikan.',
      hallazgosTitulo: 'Ditemukan data sensitif: tidak dapat dipublikasikan',
      hallazgosTexto: 'Hapus centang berkas ini (atau hapus dari proyek) lalu periksa lagi:',
      hallazgosHistorial:
        'Berkas ini pernah ada di riwayat git: meskipun sudah tidak ada, berkas tersebut tetap akan diunggah. Bersihkan riwayat sebelum mempublikasikan.',
      omitidosTitulo: 'Dibiarkan tidak dicentang demi keamanan',
      omitidosTexto:
        'File ini tampaknya berisi data sensitif dan tidak akan diunggah. Periksa isinya sebelum mencentangnya.',
      motivos: {
        archivo_sensible: 'berkas berisi kredensial atau kunci',
        clave_privada: 'kunci privat',
        token: 'kemungkinan token atau kunci',
        volcado_sql: 'dump basis data',
        respaldo: 'cadangan',
        historial: 'pernah ada di riwayat git',
      },
      detectores: {
        privada: 'kunci privat',
        github: 'token GitHub',
        aws: 'kunci AWS',
        slack: 'token Slack',
        stripe: 'kunci Stripe',
        anthropic: 'kunci Anthropic',
        openai: 'kunci OpenAI',
        google: 'kunci Google',
        gitlab: 'token GitLab',
        npm: 'token npm',
        huggingface: 'token Hugging Face',
        telegram: 'token Telegram',
        asignacion: 'nilai rahasia',
        url: 'nama pengguna dan kata sandi dalam alamat',
      } as Record<string, string>,
      linea: (n: number) => `baris ${n}`,
      gitignoreTitulo: '.gitignore yang disarankan',
      gitignoreAyuda:
        'Proyek tidak memiliki .gitignore. Ini adalah yang disarankan dan dapat Anda ubah. Rahasia, kunci, dependensi (node_modules, vendor), dan cadangan selalu dikecualikan.',
      bloqueos: {
        tiene_remoto: 'Proyek ini sudah memiliki repositori jarak jauh.',
        dentro_de_otro_repo:
          'Folder berada di dalam repositori git lain: publikasikan dari folder utama.',
        cambios_locales:
          'Ada perubahan yang belum disimpan: lakukan commit sebelum mempublikasikan.',
        demasiados: (maximo: number) =>
          `Ada lebih dari ${maximo} berkas: periksa .gitignore (apakah node_modules atau vendor terlewat?).`,
      },
      siguiente: 'Berikutnya',
      volver: 'Kembali',
      confirmarTitulo: 'Konfirmasi publikasi',
      resumenRepo: (nombre: string, visibilidad: string) =>
        `Repositori: ${nombre} (${visibilidad})`,
      resumenArchivos: (n: number) => `${n} berkas akan diunggah:`,
      resumenPush: (rama: string) =>
        `Akan dilakukan push biasa untuk cabang ${rama}. Tidak ada yang pernah dipaksakan.`,
      visibilidades: { privado: 'privat', publico: 'publik' },
      publicarAhora: 'Publikasikan sekarang',
      pasos: {
        revisar: 'Memeriksa berkas…',
        preparar: 'Menyiapkan commit pertama…',
        crear: 'Membuat repositori di GitHub…',
        subir: 'Mengunggah berkas…',
      },
      hecho: 'Dipublikasikan ke GitHub',
      hechoTexto: (url: string) => `Proyek kini ada di ${url}.`,
      abrir: 'Buka di GitHub',
    },
    avisos: {
      titulo: 'Pemberitahuan GitHub',
      texto:
        'Menampilkan kabar terbaru tentang pull request, komentar, issue, dan tinjauan Anda di Pusat Pemberitahuan. Hanya membaca: memeriksa GitHub setiap beberapa menit dengan sesi GitHub CLI Anda. Nonaktif secara bawaan.',
      activar: 'Terima pemberitahuan GitHub',
      ultima: (hora: string) => `Pemeriksaan terakhir: ${hora}.`,
      cada: (n: number) => `Diperiksa setiap ${n} menit.`,
      sinSesion: 'Masuk ke GitHub (Proyek › Tambah proyek › GitHub) untuk menerima pemberitahuan.',
      fallo: 'Tidak dapat memeriksa GitHub; akan dicoba lagi nanti.',
      abrir: 'Buka di GitHub',
      marcarLeido: 'Tandai sudah dibaca di GitHub',
      marcado: 'Ditandai sudah dibaca di GitHub.',
    },
  },
};
