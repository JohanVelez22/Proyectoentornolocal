import type { TextosExportarProyecto } from './es';

export const exportarProyectoId: TextosExportarProyecto = {
  codigos: {
    'portable.destino_invalido': 'Pilih lokasi penyimpanan file .wolfcore dari dialog.',
    'portable.sin_carpeta': 'Folder proyek sudah tidak ada.',
    'portable.clave_requerida':
      'Kata sandi diperlukan: .env dan basis data terenkripsi hanya dapat dibawa atau dibuka dengan kata sandi tersebut.',
    'portable.clave_incorrecta':
      'Kata sandi ini bukan milik file ini. Tidak ada yang diubah di komputer ini.',
    'portable.no_existe': 'File sudah tidak ada di lokasi yang dipilih.',
    'portable.danado':
      'File ini bukan proyek WolfCore Dev yang valid atau rusak. Tidak ada yang diubah.',
    'portable.version_no_soportada':
      'File ini dibuat dengan versi WolfCore Dev yang lebih baru (format {version}). Perbarui aplikasi untuk mengimpornya.',
    'portable.demasiado_grande': 'Proyek melebihi ukuran maksimum yang diizinkan ({maximo}).',
    'portable.demasiados_archivos': 'Proyek memiliki terlalu banyak file (maksimum {maximo}).',
    'portable.sin_confirmar': 'Impor belum dikonfirmasi.',
    'portable.dominio_ocupado':
      'Domain {dominio} sudah digunakan oleh proyek lain: pilih domain yang lain.',
    'portable.origen_invalido': 'File ini tidak mengizinkan pengambilan file dengan cara tersebut.',
    'portable.carpeta_invalida':
      'Folder itu tidak dapat digunakan: pilih folder lain yang bukan folder sistem, dengan nama tanpa garis miring atau titik di akhir.',
    'portable.carpeta_en_uso': 'Folder itu sudah menjadi milik proyek lain.',
    'portable.carpeta_no_vacia':
      'Folder tujuan sudah ada dan tidak kosong: pilih nama lain atau folder lain.',
    'portable.sin_puerto': 'Proyek memerlukan port, tetapi file tidak menyertakannya.',
    'portable.base_invalida': 'Nama basis data tidak valid.',
    'portable.base_existe':
      'Basis data bernama {nombre} sudah ada: masukkan nama lain agar tidak tertimpa.',
    'portable.en_curso': 'Ekspor atau impor proyek sedang berlangsung.',
  },
  ui: {
    menu: 'Ekspor proyek…',
    exportar: {
      titulo: (nombre: string) => `Ekspor «${nombre}»`,
      intro:
        'Satu file .wolfcore akan disimpan agar proyek ini dapat dibuka di komputer lain yang memakai WolfCore Dev.',
      siempre: 'Selalu disertakan',
      siempreTexto:
        'Nama, domain, dan ekstensi; jenis dan framework; versi PHP dan Node serta ekstensi PHP; server web, folder publik, dan opsi situs (HTTPS, subdomain, Xdebug, php.ini tersendiri); mesin dan versi basis data.',
      nunca: 'Kunci WolfCore Dev, token, dan kata sandi layanannya tidak akan pernah disertakan.',
      opcional: 'Pilih apa lagi yang akan disertakan',
      base: 'Dump basis data',
      baseDetalle: (nombre: string, tamano: string) => `Basis data ${nombre} (${tamano}).`,
      baseApagada:
        'Basis data tidak berada di server WolfCore Dev yang menyala: nyalakan server agar basis data dapat disertakan.',
      sinBase: 'Proyek ini tidak memiliki basis data terkait.',
      archivos: 'File proyek',
      archivosDetalle: (total: number, tamano: string, fuera: number) =>
        `${total} file (${tamano}). ${fuera} tidak disertakan: vendor, node_modules, cache, log, dan file berisi rahasia.`,
      gitConRepositorio: 'Tidak ada remote Git: folder .git ikut dibawa bersama file.',
      gitSinRepositorio: (remoto: string, rama: string) =>
        `Folder .git tidak ikut dibawa: yang disimpan adalah alamat remote (${remoto}) dan cabang (${rama}).`,
      env: 'File .env, dienkripsi dengan kata sandi',
      envAviso:
        '.env dapat berisi kata sandi dan kunci. File ini hanya ikut dibawa jika dienkripsi dengan kata sandi yang Anda tulis di sini; penerima file akan membutuhkannya.',
      envSinMarcar: {
        archivo: 'Jika tidak dicentang, templat .env.example yang diekspor.',
        claves: 'Jika tidak dicentang, hanya nama variabel yang diekspor, tanpa nilainya.',
        ninguno: 'Proyek ini tidak memiliki .env.',
      },
      clave: 'Kata sandi',
      claveOpcional: 'Kata sandi (opsional)',
      claveRepetir: 'Ulangi kata sandi',
      claveAyuda:
        'Minimal 10 karakter. Kata sandi tidak disimpan di mana pun: jika Anda lupa, data terenkripsi tidak dapat dipulihkan.',
      claveBase: 'Dengan kata sandi, dump basis data juga dibawa dalam keadaan terenkripsi.',
      claveCorta: 'Kata sandi harus terdiri dari minimal 10 karakter.',
      claveDistinta: 'Kedua kata sandi tidak cocok.',
      vista: 'Pratinjau',
      calculando: 'Menghitung…',
      tamano: (tamano: string) => `Perkiraan ukuran: ${tamano} sebelum dikompresi.`,
      entra: {
        datos: 'Data dan konfigurasi proyek',
        base: 'Dump basis data',
        baseCifrada: 'Dump basis data (terenkripsi)',
        archivos: (total: number) => `${total} file proyek`,
        repositorio: 'Folder .git',
        envCifrado: '.env terenkripsi',
        envEjemplo: 'Templat .env, tanpa rahasia',
      },
      exportarBoton: 'Ekspor…',
      exportando: 'Mengekspor…',
      fases: {
        archivos: 'Mengumpulkan file…',
        base: 'Membuat dump basis data…',
        empaquetar: 'Membuat file…',
      },
      hecho: (archivo: string, tamano: string) =>
        `Proyek berhasil diekspor ke ${archivo} (${tamano}).`,
      avisos: {
        base_no_incluida: 'Basis data tidak disertakan: tidak tersedia.',
        base_fallo: 'Dump basis data gagal dibuat; file dibuat tanpa basis data.',
        env_no_incluido: '.env tidak disertakan: proyek tidak memilikinya.',
      },
    },
    importar: {
      boton: 'Impor proyek WolfCore…',
      titulo: 'Impor proyek WolfCore',
      soltar: 'Letakkan file .wolfcore di sini untuk mengimpornya',
      pasos: {
        archivo: 'File',
        archivos: 'Berkas',
        dominio: 'Domain',
        requisitos: 'Persyaratan',
        opciones: 'Opsi',
        resumen: 'Ringkasan',
      },
      archivo: {
        texto:
          'Pilih file .wolfcore yang diekspor di komputer lain. File diperiksa seluruhnya sebelum ada yang diubah, dan isinya tidak pernah dijalankan.',
        elegir: 'Pilih file…',
        cambiar: 'Pilih file lain',
        ninguno: 'Belum ada file yang dipilih.',
        leyendo: 'Membaca dan memeriksa file…',
        origen: (fecha: string, version: string) =>
          `Diekspor pada ${fecha} dengan WolfCore Dev ${version}.`,
        ignoradas: (n: number) =>
          `${n} entri dalam file yang bukan bagian dari proyek akan diabaikan.`,
        trae: 'Isi file',
        proyecto: (nombre: string, tipo: string) => `Proyek ${nombre} (${tipo})`,
        php: (version: string) => `PHP ${version}`,
        node: (version: string) => `Node.js ${version}`,
        base: (motor: string, nombre: string) => `Basis data ${nombre} (${motor})`,
        baseSinVolcado: 'tanpa dump',
        baseCifrada: 'dump terenkripsi',
        baseEnClaro: 'dengan dump',
        archivos: (total: number, tamano: string) => `${total} file (${tamano})`,
        sinArchivos: 'File proyek tidak disertakan.',
        remoto: (remoto: string) => `Remote Git: ${remoto}`,
        env: {
          cifrado: '.env terenkripsi dengan kata sandi',
          ejemplo: 'Templat .env, tanpa rahasia',
          ninguno: 'Tanpa .env',
        },
      },
      archivos: {
        titulo: 'Dari mana file proyek diambil?',
        origenes: {
          paquete: 'Ekstrak dari file',
          clonar: 'Kloning dari remote Git yang tersimpan',
          carpeta: 'Saya sudah memilikinya di sebuah folder di komputer ini',
        },
        gitClonarDetalle: (remoto: string, rama: string) => `${remoto} (cabang ${rama})`,
        carpetaPadre: 'Folder tempat proyek akan dibuat',
        carpetaExistente: 'Folder proyek',
        elegirCarpeta: 'Pilih folder…',
        sinCarpeta: 'Belum ada folder yang dipilih.',
        nombre: 'Nama folder baru',
        nombreInvalido:
          'Tulis nama folder tanpa garis miring, tanpa titik dua, dan tanpa titik di akhir.',
        destino: (ruta: string) => `${ruta} akan dibuat.`,
        noSeToca: 'Tidak ada file yang sudah ada di folder itu yang dihapus atau ditimpa.',
      },
      dominio: {
        titulo: 'Domain di komputer ini',
        nombre: 'Nama',
        ocupado: (original: string) =>
          `${original} sudah digunakan oleh proyek lain di komputer ini: nama lain disarankan.`,
        resultado: (dominio: string) => `Proyek akan terbuka di ${dominio}.`,
        invalido: 'Tulis nama yang terdiri dari huruf, angka, atau tanda hubung.',
        faltaConfirmar: 'Centang kotak untuk mengonfirmasi ekstensi tersebut.',
      },
      requisitos: {
        texto:
          'Inilah yang dibutuhkan proyek di komputer ini. Anda dapat menginstal yang kurang sekarang, atau lanjut dan menginstalnya nanti dari Layanan.',
        seguirSin:
          'Masih ada yang belum terinstal: proyek akan dibuat, tetapi tidak akan terbuka sampai semuanya terinstal.',
      },
      opciones: {
        titulo: 'Yang dilakukan saat mengimpor',
        base: 'Pulihkan basis data',
        baseNombre: 'Nama basis data di komputer ini',
        baseNoSePisa: 'Basis data yang sudah ada tidak pernah ditimpa.',
        baseNombreInvalido:
          'Gunakan hanya huruf, angka, tanda hubung, dan garis bawah (maksimum 64).',
        env: 'Gunakan .env dari file',
        envAjuste:
          '.env disesuaikan dengan komputer ini (alamat situs serta server dan port basis data), dengan salinan sebelumnya jika .env sudah ada.',
        envEjemplo:
          'Tanpa .env dari file, templat yang digunakan dan Anda perlu melengkapi nilainya.',
        clave: 'Kata sandi file',
        claveAyuda:
          'Kata sandi yang ditulis saat mengekspor. Diperlukan untuk .env dan basis data terenkripsi.',
        composer: 'Jalankan composer install',
        npm: 'Jalankan npm install',
        sinScripts:
          'Demi keamanan, instalasi dilakukan tanpa menjalankan skrip proyek. Periksa kodenya dan jalankan sendiri jika Anda memercayainya.',
        confirmar:
          'Saya memahami bahwa proyek akan dibuat di komputer ini dengan isi file tersebut.',
        importarBoton: 'Impor proyek',
        faltaClave: 'Tulis kata sandi file atau hapus centang .env dan basis data.',
        faltaConfirmar: 'Centang kotak konfirmasi.',
      },
      progreso: {
        titulo: 'Mengimpor proyek…',
        noCierre: 'Jangan tutup WolfCore Dev sampai proses selesai.',
        fases: {
          validar: 'Memeriksa file…',
          archivos: 'Menyiapkan file…',
          env: 'Menyiapkan .env…',
          sitio: 'Membuat situs…',
          base: 'Memulihkan basis data…',
          dependencias: 'Menginstal dependensi…',
        },
      },
      resumen: {
        listo: (dominio: string) => `Proyek berhasil diimpor ke ${dominio}.`,
        parcial: 'Impor selesai, tetapi masih ada yang perlu diperiksa.',
        sinSitio: 'File sudah berada di foldernya, tetapi situs tidak dapat dibuat.',
        carpeta: (ruta: string) => `Folder: ${ruta}`,
        copiaEnv: (ruta: string) => `Salinan .env sebelumnya: ${ruta}`,
        hecho: 'Yang sudah selesai',
        falta: 'Yang masih perlu dilakukan',
        nadaPendiente: 'Tidak ada yang tertunda.',
        pasos: {
          archivos: 'File proyek',
          env: 'File .env',
          sitio: 'Situs dan domain',
          base: 'Basis data',
          composer: 'composer install',
          npm: 'npm install',
        },
        estados: { listo: 'Selesai', omitido: 'Tidak dilakukan', fallo: 'Gagal' },
        motivos: {
          no_pedido: 'tidak diminta',
          no_viene: 'tidak ada dalam file',
          sin_servidor: 'tidak ada server untuk mesin tersebut yang terinstal',
          base_existe: 'basis data dengan nama itu sudah ada dan tidak diubah',
          sin_sitio: 'situs tidak dibuat',
          sin_env: 'proyek tidak memiliki .env',
          ya_habia_env: 'folder sudah memiliki .env dan tetap dipertahankan',
          sin_composer_json: 'tidak ada composer.json',
          sin_package_json: 'tidak ada package.json',
          error: 'terjadi kesalahan',
        },
        pendientes: {
          confiar:
            'Proyek ini berasal dari komputer lain dan belum dipercaya: periksa kodenya dan tandai sebagai tepercaya untuk menggunakan perintah dan prosesnya.',
          subdominios: 'Subdomain belum dibuat: tambahkan di Edit proyek.',
          extensiones_php: (lista: string) =>
            `Aktifkan ekstensi PHP yang digunakan proyek ini: ${lista}.`,
          php_ini:
            'Beberapa pengaturan php.ini dari file tidak diterapkan demi keamanan: periksa di Edit proyek.',
          xdebug: 'Xdebug masuk dalam keadaan nonaktif: aktifkan di Edit proyek jika diperlukan.',
          apache: 'Proyek menggunakan Apache, yang tidak terinstal: proyek dibuat dengan Nginx.',
          env_revisar: 'Lengkapi nilai .env: file ini dibuat dari templat.',
          wp_config: 'Periksa data basis data di wp-config.php.',
          dependencias: 'Instal dependensi proyek (Composer atau npm).',
          sin_scripts:
            'Dependensi diinstal tanpa menjalankan skrip: jalankan sendiri jika Anda memercayai proyek ini.',
          usuario_bd:
            'Pengguna khusus basis data tidak dapat dibuat: .env tetap memakai pengguna sebelumnya.',
          repositorio_sin_remoto:
            'Repositori Git masuk tanpa remote dan hook: atur remote jika diperlukan.',
        },
        abrir: 'Buka situs',
      },
      siguiente: 'Berikutnya',
      atras: 'Kembali',
    },
  },
};
