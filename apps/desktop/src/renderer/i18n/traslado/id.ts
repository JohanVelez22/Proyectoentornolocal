import type { FormasPlural } from '../../utilidades/plurales';
import type { TextosTraslado } from './es';

/** Cambio de versión de una base de datos (id). Misma forma que `es.ts`. */
export const trasladoId: TextosTraslado = {
  tipos: {
    tabla: 'tabel',
    vista: 'view',
    vista_materializada: 'view termaterialisasi',
    secuencia: 'sekuens',
    indice: 'indeks',
    funcion: 'fungsi',
    procedimiento: 'prosedur',
    disparador: 'trigger',
    evento: 'event',
    tipo: 'tipe',
    restriccion: 'batasan',
    esquema: 'skema',
    extension: 'ekstensi',
  },
  objeto: '{tipo} {nombre}',
  objetoEnTabla: '{tipo} {nombre} pada {tabla}',
  separador: ', ',
  yMas: {
    one: '{lista} dan {n} lainnya',
    few: '{lista} dan {n} lainnya',
    many: '{lista} dan {n} lainnya',
    other: '{lista} dan {n} lainnya',
  } satisfies FormasPlural,
  conBase: '{base}: {texto}',
  avisos: {
    'traslado.recreados': {
      uno: 'Dump tidak membawa objek berikut dengan benar ({lista}): objek tersebut dibuat ulang di {destino} berdasarkan {origen}. Tidak ada yang perlu dilakukan.',
      varios:
        'Dump tidak membawa objek berikut dengan benar ({lista}): objek tersebut dibuat ulang di {destino} berdasarkan {origen}. Tidak ada yang perlu dilakukan.',
    },
    'traslado.objeto_no_trasladado':
      'Tidak dapat memindahkan {objeto}: objek itu masih ada di {origen}, yang tidak diubah. Untuk memulihkannya, jalankan {sql} di sana lalu jalankan hasilnya di basis data ini di {destino}.',
    'traslado.usuario_no_copiado':
      'Pengguna {usuario} tidak dapat disalin ke {destino}. Buat pengguna itu di sana dengan kata sandi yang sama dan berikan hak aksesnya: {sql}',
    'traslado.definidores_sin_cuenta': {
      uno: 'Ada view, rutin, trigger, atau event atas nama {lista}, yang tidak ada di {destino}: semuanya akan gagal saat digunakan. Buat akun tersebut di sana atau buat ulang objek-objek itu dengan DEFINER lain.',
      varios:
        'Ada view, rutin, trigger, atau event atas nama {lista}, yang tidak ada di {destino}: semuanya akan gagal saat digunakan. Buat akun tersebut di sana atau buat ulang objek-objek itu dengan DEFINER lain.',
    },
    'traslado.pg_objetos_no_trasladados': {
      uno: 'Tidak dipindahkan: {lista}. Objek tersebut masih ada di {origen}, yang tidak diubah: untuk memulihkannya, cadangkan basis data di sana lalu pulihkan di {destino}, atau buat secara manual apa yang kurang.',
      varios:
        'Tidak dipindahkan: {lista}. Objek tersebut masih ada di {origen}, yang tidak diubah: untuk memulihkannya, cadangkan basis data di sana lalu pulihkan di {destino}, atau buat secara manual apa yang kurang.',
    },
    'traslado.pg_dueno_no_copiado':
      'Pengguna {usuario}, pemilik basis data, tidak dapat disalin ke {destino}: proyek yang memakainya tidak akan bisa masuk. Buat pengguna itu di sana dengan kata sandi yang sama dan kembalikan basis data kepadanya: {sql} Setelah itu, di dalam basis data: {sqlEnBase}',
    'traslado.pg_roles_sin_copiar': {
      uno: 'Basis data ini juga dipakai oleh pengguna {lista}, yang tidak ada di {destino}: hanya pemilik setiap basis data yang disalin. Agar bisa masuk lagi, buat pengguna tersebut di sana dengan kata sandinya ({sql}) dan berikan kembali hak aksesnya dengan GRANT.',
      varios:
        'Basis data ini juga dipakai oleh pengguna {lista}, yang tidak ada di {destino}: hanya pemilik setiap basis data yang disalin. Agar bisa masuk lagi, buat pengguna tersebut di sana dengan kata sandinya ({sql}) dan berikan kembali hak aksesnya dengan GRANT.',
    },
    'traslado.sin_comprobar':
      'Tidak dapat memeriksa apakah basis data tiba dengan lengkap maupun menyalin penggunanya ke {destino}. Di MySQL dan MariaDB, rutin, trigger, dan event-nya juga tidak disalin: semuanya masih ada di {origen}, yang tidak diubah. Bandingkan tabel, view, dan rutinnya dengan yang ada di {origen}, yang tidak diubah, lalu buat di {destino} pengguna yang dipakai proyek.',
    'traslado.con_definer':
      'Berisi view, rutin, atau trigger dengan DEFINER, dan pengguna tidak disalin ke {destino}: buat pengguna itu di sana atau ubah DEFINER-nya.',
    'traslado.proyecto_en_origen':
      'Proyek {proyecto} masih terhubung ke {origen} (port {puertoOrigen}), yang tidak diubah. Agar memakai {destino}, ubah port basis datanya menjadi {puertoDestino} di {archivo} miliknya: nama basis data, pengguna, dan kata sandinya tetap sama.',
  },
  env: {
    titulo: 'Proyek yang masih memakai instans sebelumnya',
    ayuda:
      'Basis datanya sudah disalin dengan benar ke {destino}, tetapi konfigurasinya masih mengarah ke {origen}, yang tidak diubah. Anda dapat mengarahkannya ke instans baru dari sini: sebelum ditulis, Anda akan melihat apa yang berubah.',
    detalle: 'Basis data {base} · port {puertoOrigen} → {puertoDestino}',
    apuntar: 'Arahkan ke {destino}',
    leyendo: 'Membaca .env proyek…',
    escribiendo: 'Menulis .env…',
    archivo: 'Berkas yang berubah:',
    linea: 'Baris {n}',
    antes: 'Sebelum',
    despues: 'Sesudah',
    nota: 'Hanya baris-baris itu yang berubah; sisa berkas tetap persis sama. Sebelum menulis, salinan .env saat ini disimpan di folder data WolfCore Dev.',
    confirmar: 'Tulis perubahan',
    hecho: {
      one: '{proyecto} sekarang mengarah ke {destino}: {n} baris di .env-nya diubah.',
      few: '{proyecto} sekarang mengarah ke {destino}: {n} baris di .env-nya diubah.',
      many: '{proyecto} sekarang mengarah ke {destino}: {n} baris di .env-nya diubah.',
      other: '{proyecto} sekarang mengarah ke {destino}: {n} baris di .env-nya diubah.',
    } satisfies FormasPlural,
    copiaGuardada: 'Salinan .env sebelumnya telah disimpan.',
    cacheLaravel:
      'Proyek ini menyimpan konfigurasi Laravel di cache (bootstrap/cache/config.php): perubahan baru berlaku setelah Anda menjalankan perintah ini di folder proyek. WolfCore Dev tidak menjalankannya untuk Anda.',
    falloTitulo: 'Tidak dapat mengubah .env',
    falloQueHacer:
      'Berkas tidak diubah. Anda dapat mencoba lagi atau mengubah port secara manual di .env proyek.',
    herramienta: 'Perubahan versi basis data',
    manualTitulo: 'Yang ini harus diubah secara manual',
    manualPasos:
      'Agar memakai {destino}, buka {archivo} dan atur port basis data ke {puertoDestino} (misalnya: {ejemplo}). Nama basis data, pengguna, dan kata sandinya tetap sama.',
    motivos: {
      no_confiado:
        'Proyek ini tidak ditandai sebagai tepercaya, sehingga WolfCore Dev tidak mengubah berkas-berkasnya. Percayai proyek ini untuk melakukan perubahan dari sini, atau lakukan secara manual.',
      wp_config:
        'Proyek ini menyimpan koneksinya di wp-config.php, berkas yang tidak diubah oleh WolfCore Dev.',
      sin_env: 'Proyek ini tidak memiliki berkas .env.',
      env_local:
        'Server basis data dideklarasikan di .env.local, yang lebih diutamakan daripada .env. WolfCore Dev tidak mengubah berkas itu.',
      no_normal:
        'Berkas .env proyek ini berupa tautan atau berada di luar foldernya, dan WolfCore Dev tidak menulis melalui tautan.',
      no_legible:
        'Berkas .env terlalu besar atau memakai pengodean yang tidak dapat disunting dengan aman.',
      sin_puerto:
        'Berkas .env tidak menyebutkan port basis data (memakai port bawaan mesin basis data), jadi tidak ada baris yang perlu diubah.',
      valor_distinto:
        'Port yang disebutkan di .env bukan port {origen} ({puertoOrigen}); mungkin Anda sudah mengubahnya.',
    },
  },
};
