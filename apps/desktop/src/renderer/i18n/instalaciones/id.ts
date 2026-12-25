import type { TextosInstalaciones } from './es';

export const instalacionesId: TextosInstalaciones = {
  codigos: {
    'herramientas.instalacion_cancelada': 'Izin administrator dibatalkan: tidak ada yang dipasang.',
    'ia.lmstudio_sin_cli':
      'Alat lms dari LM Studio tidak ditemukan: buka LM Studio sekali lalu coba lagi.',
    'ia.catalogo_sin_red':
      'Katalog daring tidak dapat dibaca: katalog yang sudah ada di aplikasi tetap digunakan.',
    'ia.catalogo_invalido':
      'Respons katalog daring tidak valid atau terlalu besar: dibuang dan katalog yang sudah ada di aplikasi tetap digunakan.',
    'ia.lmstudio_descarga_fallo': 'LM Studio tidak dapat mengunduh model (kode {codigo}).',
    'ia.explorador_nombre': 'Nama model tidak valid.',
    'ia.servidor_imagen':
      'Tidak dapat terhubung ke server gambar lokal. Pastikan ComfyUI atau Stable Diffusion WebUI berjalan lalu coba lagi.',
    'ia.respuesta_grande':
      'Penyedia mengembalikan gambar yang terlalu besar. Coba ukuran lebih kecil atau penyedia lain.',
    'ia.imagen_no_generada': 'Penyedia tidak mengembalikan gambar apa pun.',
    'ia.sin_modelo_imagen':
      'Penyedia ini tidak punya model yang menghasilkan gambar: pilih yang lain atau pasang yang mendukung gambar.',
    'ia.lmstudio_servidor_fallo': 'Server LM Studio tidak dapat dijalankan (kode {codigo}).',
    'ia.lmstudio_sin_app': 'LM Studio tidak ditemukan di komputer ini.',
  },
  ui: {
    winget: {
      instalar: 'Pasang',
      actualizar: 'Perbarui',
      seEjecutara: 'WolfCore Dev akan menjalankan perintah ini persis:',
      confirmar: 'Ya, pasang',
      ejecutando: (s: number) =>
        `Memasang… (${s} dtk). Bisa memakan beberapa menit: jangan tutup WolfCore Dev.`,
      hecho: 'Pemasangan selesai.',
      yaEstaba: 'Sudah terpasang dan mutakhir.',
      fallo: 'Pemasangan tidak selesai dengan baik: periksa pemberitahuan berisi detailnya.',
      verSalida: 'Lihat keluaran pemasang',
      sinWinget:
        'Komputer ini tidak punya winget (Penginstal Aplikasi): pasang dari Microsoft Store.',
      instalado: 'Terpasang',
      noInstalado: 'Belum terpasang',
      paginaOficial: 'Halaman resmi',
    },
    progreso: {
      fases: {
        preparando: 'Menyiapkan…',
        descargando: 'Mengunduh…',
        verificando: 'Memverifikasi unduhan…',
        instalando: 'Memasang…',
      },
      bytes: (hecho: string, total: string) => `${hecho} / ${total}`,
      porcentaje: (n: number) => `${n} %`,
      segundos: (s: number) => `${s} s`,
      etiqueta: 'Kemajuan pemasangan',
      aviso: 'Bisa memakan waktu beberapa menit: jangan tutup WolfCore Dev.',
      desinstalar: {
        fases: {
          deteniendo: 'Menghentikan…',
          quitando: 'Menghapus berkas…',
          limpiando: 'Merapikan…',
        },
        etiqueta: 'Kemajuan pencopotan',
        aviso: 'Bisa memakan waktu sebentar: jangan tutup WolfCore Dev.',
      },
    },
    pwsh: {
      titulo: 'PowerShell 7',
      intro:
        'Versi modern PowerShell. Windows menyertakan Windows PowerShell 5.1; beberapa bagian di halaman ini (seperti CompletionPredictor) membutuhkan PowerShell 7.',
      instalada: (v: string) => `Terpasang: ${v}`,
      instaladaSinVersion: 'Terpasang',
      noInstalada: 'Belum terpasang',
      ultima: (v: string) => `Rilis terbaru: ${v}`,
      sinUltima: 'Versi terbaru tidak dapat diperiksa (luring).',
      desactualizada: 'Ada versi yang lebih baru',
      alDia: 'Mutakhir',
      instalar: 'Pasang PowerShell 7',
      actualizar: 'Perbarui PowerShell 7',
      viaWinget:
        'Dipasang dengan winget, hanya untuk pengguna Anda dan tanpa izin administrator. Perintah ini akan dijalankan:',
      viaMsi:
        'Komputer ini tidak punya winget: pemasang MSI resmi PowerShell akan dipakai. Langkah-langkahnya:',
      pasoDescargar: 'Mengunduh MSI resmi dari rilis github.com/PowerShell/PowerShell.',
      pasoHuella:
        'Memeriksa SHA-256-nya dengan berkas hashes.sha256 dari rilis yang sama. Tanpa sidik jari, tidak ada yang dipasang.',
      pasoMsiexec:
        'Menjalankan msiexec /package <MSI> /quiet /norestart dengan izin administrator (Windows akan bertanya sekali).',
      hecho: 'Selesai. Buka terminal baru untuk memakai PowerShell 7.',
      hechoMsi: (v: string) =>
        `PowerShell ${v} sudah terpasang. Buka terminal baru untuk memakainya.`,
    },
    pasos: {
      titulo: 'Pasang semua yang kurang',
      ayuda:
        'Periksa perintahnya: setelah Anda konfirmasi, WolfCore Dev menjalankannya satu per satu, tanpa izin administrator, dan menampilkan kemajuan masing-masing.',
      boton: (n: number) => `Pasang yang kurang (${n})`,
      nada: 'Tidak ada yang kurang yang bisa dipasang dari sini.',
      confirmar: 'Ya, jalankan perintahnya',
      progreso: (i: number, n: number) => `Langkah ${i} dari ${n}`,
      estado: {
        pendiente: 'Menunggu',
        enCurso: 'Berjalan…',
        ok: 'Selesai',
        fallo: 'Gagal',
      },
      terminado: (ok: number, n: number) => `Selesai: ${ok} dari ${n} terpasang.`,
    },
    filtro: {
      otroSistema: (sistema: string) =>
        `Komputer ini bukan ${sistema}: WolfCore Dev hanya memasang di sistem tempat ia dibuka. Di komputer ${sistema} Anda, gunakan perintah dari panduan di atas.`,
      linuxSinWsl:
        'Untuk memasang di Linux dari komputer ini, Anda perlu distribusi WSL: buat dengan alat WSL.',
    },
    lmStudio: {
      instalarAyuda:
        'LM Studio belum terpasang. Dipasang dengan winget (ElementLabs.LMStudio), hanya untuk pengguna Anda:',
      sinCli:
        'LM Studio sudah terpasang, tetapi belum membuat alat lms-nya. Buka dari sini dan WolfCore Dev akan memeriksanya sendiri.',
      iniciar: 'Jalankan server',
      iniciarAyuda:
        'Menjalankan server LM Studio hanya di 127.0.0.1:1234 (tidak terlihat dari komputer lain). Yang dijalankan:',
      iniciando: (s: number) => `Menjalankan server… (${s} dtk)`,
      iniciado: 'Server LM Studio berjalan di 127.0.0.1:1234.',
      abrir: 'Buka LM Studio',
      abriendo: 'Membuka LM Studio…',
      esperandoCli: (s: number) => `Menunggu LM Studio selesai bersiap… (${s} dtk)`,
      noAparecio:
        'LM Studio belum membuat alat lms-nya. Biarkan selesai dimuat lalu tekan «Periksa lagi».',
      abrirFallo: 'LM Studio tidak dapat dibuka.',
      listo: 'Selesai: alat lms kini tersedia.',
    },
    agentes: {
      grupoCli: 'Konsol (CLI)',
      grupoCliAyuda:
        'Dipakai dari terminal. Paket npm dipasang dengan Node milik WolfCore Dev; Antigravity CLI dengan winget.',
      grupoGui: 'Dengan antarmuka (GUI)',
      grupoGuiAyuda:
        'Aplikasi desktop. Dipasang dengan winget dari paket resminya, yang sidik jarinya diverifikasi.',
      sinHermes:
        'Hermes Agent tidak punya aplikasi desktop di winget dan pemasangnya adalah skrip tanpa sidik jari yang dipublikasikan: WolfCore Dev tidak menjalankannya. Ikuti panduan resminya.',
    },
    locales: {
      puerto: 'Port',
      guardarPuerto: 'Simpan port',
      puertoGuardado: (p: number) => `Port ${p} disimpan: dipakai saat dijalankan berikutnya.`,
      autoIniciar: 'Nyalakan saat WolfCore Dev dimulai',
      ayuda:
        'Selalu hanya di 127.0.0.1 (tidak terlihat dari komputer lain). Port dari 1024 sampai 65535 dan harus bebas.',
    },
    omni: {
      instalar: 'Pasang OmniRoute',
      instalarAyuda:
        'Dipasang dengan Node milik WolfCore Dev di foldernya sendiri (npm global Anda tidak disentuh). Lalu diperiksa otomatis.',
      instalado: 'Diperiksa: OmniRoute sudah terpasang. Sekarang Anda bisa menjalankannya.',
    },
  },
};
