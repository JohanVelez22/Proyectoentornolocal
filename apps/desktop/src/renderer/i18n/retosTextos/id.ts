import type { TextosRetos } from './tipos';

/** Explicaciones y preguntas de los retos en este idioma, traducidas del inglés. */
export const retosId: TextosRetos = {
  'js-typeof-null': {
    explicacion:
      'typeof null mengembalikan "object": ini bug historis JavaScript yang dipertahankan demi kompatibilitas.',
  },
  'js-suma-texto': {
    explicacion:
      'Jika salah satu operand + adalah string, + akan menggabungkan: 1 menjadi "1" dan hasilnya "12".',
  },
  'js-length': {
    explicacion: 'length adalah jumlah elemen: 3. Indeks berjalan dari 0 sampai 2.',
  },
  'js-join': {
    explicacion:
      'join menggabungkan elemen-elemen menjadi satu string dengan pemisah yang diberikan. split melakukan kebalikannya (pada sebuah string).',
  },
  'js-const': {
    explicacion:
      'Sebuah const tidak bisa ditetapkan ulang: baris 2 melempar TypeError. Gunakan let jika nilainya berubah.',
  },
  'js-coma-flotante': {
    explicacion:
      'Angka berupa floating point biner: 0.1 + 0.2 menghasilkan 0.30000000000000004, sehingga tidak sama dengan 0.3.',
  },
  'js-sort': {
    explicacion:
      'sort() tanpa fungsi membandingkan sebagai string: "10" muncul sebelum "2". Untuk angka: sort((a, b) => a - b).',
  },
  'js-bloque': {
    explicacion:
      'let memiliki cakupan blok: x di dalam kurung kurawal adalah variabel yang berbeda. Di luarnya nilainya tetap 5.',
  },
  'js-filter': {
    explicacion:
      'filter mengembalikan array baru berisi elemen yang lolos pengujian. map akan mengubah semuanya; find hanya mengembalikan yang pertama.',
  },
  'js-undefined-prop': {
    explicacion:
      'usuario.direccion bernilai undefined dan membaca .calle dari undefined melempar TypeError. usuario.direccion?.calle menghindarinya.',
  },
  'js-multiplica-texto': {
    explicacion: 'Berbeda dengan +, operator * selalu mengonversi ke angka: "5" * "2" adalah 10.',
  },
  'js-typeof-nan': {
    explicacion:
      'NaN («not a number») anehnya merupakan nilai bertipe number. Gunakan Number.isNaN() untuk mendeteksinya.',
  },
  'js-var-timeout': {
    explicacion:
      'var tidak membuat satu variabel per iterasi: saat timeout dijalankan, perulangan sudah selesai dan i bernilai 3. Dengan let hasilnya 0 1 2.',
  },
  'js-microtarea': {
    explicacion:
      'then dari promise yang sudah selesai dijalankan sebagai microtask, setelah kode saat ini selesai: pertama a dan c, lalu b.',
  },
  'js-spread': {
    explicacion:
      'Sintaks spread (...) menyalin properti dari original; edad yang ditulis setelahnya menimpanya.',
  },
  'js-await': {
    explicacion:
      'Fungsi async mengembalikan promise: baris 4 kekurangan await (const valor = await cargar();). Tanpa itu yang tercetak «[object Promise]1».',
  },
  'py-len': {
    explicacion: 'len menghitung karakter: h, o, l, a berjumlah 4.',
  },
  'py-division-entera': {
    explicacion:
      '// adalah pembagian bulat (floor division): 7 // 2 adalah 3. Pembagian biasa 7 / 2 akan menghasilkan 3.5.',
  },
  'py-repetir': {
    explicacion: 'Mengalikan string dengan bilangan bulat akan mengulangnya: "ab" tiga kali.',
  },
  'py-append': {
    explicacion:
      'append menambahkan ke akhir list. List Python tidak punya push; add milik set dan insert juga membutuhkan posisi.',
  },
  'py-dos-puntos': {
    explicacion: 'Titik dua di akhir if (baris 2) hilang: if edad >= 18:',
  },
  'py-indice-negativo': {
    explicacion: 'Indeks negatif menghitung dari belakang: -1 adalah elemen terakhir.',
  },
  'py-bool-vacio': {
    explicacion: 'String kosong bernilai «falsy» di Python, seperti 0, None, [] dan {}.',
  },
  'py-potencia': {
    explicacion: '** adalah perpangkatan. Di Python ^ adalah XOR bitwise, bukan pangkat.',
  },
  'py-str-int': {
    explicacion:
      'Anda tidak bisa menjumlahkan string dan int (TypeError di baris 4). Gunakan f"Total: {total}" atau str(total).',
  },
  'py-flotante': {
    explicacion:
      'Seperti di sebagian besar bahasa, 0.1 + 0.2 adalah 0.30000000000000004. Gunakan math.isclose() untuk membandingkan desimal.',
  },
  'py-comprension-if': {
    explicacion: 'i % 2 bernilai 1 (true) untuk bilangan ganjil: dari 0 sampai 4 tersisa 1 dan 3.',
  },
  'py-sorted': {
    explicacion:
      'sorted() mengembalikan list baru dan tidak mengubah yang asli. numeros.sort() akan mengubahnya (dan mengembalikan None).',
  },
  'py-defecto-mutable': {
    explicacion:
      'Nilai default [] dibuat satu kali, saat fungsi didefinisikan, dan dibagikan di antara pemanggilan. Gunakan lista=None dan buat di dalam fungsi.',
  },
  'py-referencia': {
    explicacion:
      'b = a tidak menyalin list: kedua nama menunjuk ke list yang sama. Gunakan a.copy() atau list(a) untuk menyalinnya.',
  },
  'py-items': {
    explicacion:
      'items() menghasilkan pasangan (kunci, nilai) yang diurai menjadi nombre dan edad. entries tidak ada di Python.',
  },
  'py-global': {
    explicacion:
      'Menetapkan contador di dalam fungsi membuatnya menjadi lokal, sehingga baris 3 membacanya sebelum bernilai (UnboundLocalError). Diperlukan global contador.',
  },
  'php-strlen': {
    explicacion: 'strlen mengembalikan panjang string: 4.',
  },
  'php-suma-texto': {
    explicacion:
      'Di PHP + selalu berarti penjumlahan: string numerik "5" menjadi 5. String digabungkan dengan titik (.).',
  },
  'php-interpolacion': {
    explicacion:
      'Di dalam tanda kutip ganda, PHP menyisipkan nilai variabel. Dengan tanda kutip tunggal yang tercetak «Hola $nombre».',
  },
  'php-count': {
    explicacion:
      'count() menghitung elemen sebuah array. strlen untuk string; length dan size bukan fungsi PHP.',
  },
  'php-punto-y-coma': {
    explicacion:
      'Titik koma di akhir baris 2 hilang. PHP melaporkan baris 3 («unexpected token echo») karena di situlah ia menyadari masalahnya.',
  },
  'php-division': {
    explicacion:
      '/ mengembalikan float jika pembagiannya tidak habis: 2.5. Gunakan intdiv(10, 4) untuk pembagian bulat.',
  },
  'php-comparacion-8': {
    explicacion:
      'Sejak PHP 8, membandingkan angka dengan string non-numerik membandingkannya sebagai string: "0" tidak sama dengan "a". PHP 7 menghasilkan true.',
  },
  'php-precedencia-punto': {
    explicacion:
      'Sejak PHP 8, + dan - lebih diutamakan daripada titik: 3 + 2 dihitung lebih dulu, lalu digabungkan. Di PHP 7 ini adalah error tipe.',
  },
  'php-array-filter': {
    explicacion:
      '=== membandingkan nilai dan tipe: bilangan genap bersisa 0. Satu = saja adalah penugasan dan di sini merupakan error sintaks.',
  },
  'php-argumentos': {
    explicacion:
      'doble() membutuhkan satu argumen dan baris 5 memanggilnya tanpa argumen: ArgumentCountError.',
  },
  'php-repeat': {
    explicacion:
      'str_repeat mengulang «ab» dua kali dan strtoupper mengubah «c» menjadi huruf kapital; titik menggabungkannya.',
  },
  'php-referencia-foreach': {
    explicacion:
      'Setelah foreach pertama, $v masih merupakan referensi ke $a[2]. foreach kedua menulis setiap nilai ke $a[2]: 1, lalu 2, lalu dirinya sendiri (2). Panggil unset($v) setelah foreach by-reference.',
  },
  'php-intdiv': {
    explicacion:
      'intdiv(7, 2) adalah 3 dan % lebih diutamakan daripada titik: 7 % 3 adalah 1. Hasilnya «3 1».',
  },
  'php-null-coalescing': {
    explicacion:
      '?? mengembalikan nilai di kiri jika sudah diatur dan bukan null; jika tidak, nilai di kanan.',
  },
  'php-promocion': {
    explicacion:
      'Constructor property promotion (PHP 8) mendeklarasikan dan menetapkan $x hanya dengan menulis visibilitasnya: public int $x.',
  },
  'php-privada': {
    explicacion:
      'Properti tersebut private: tidak bisa dibaca di luar kelas (baris 6, «Cannot access private property»). Tambahkan metode getNombre() atau jadikan public.',
  },
  'sql-count': {
    explicacion: 'COUNT(*) menghitung semua baris, termasuk yang berisi NULL: 4.',
  },
  'sql-where': {
    explicacion: 'WHERE hanya menyisakan baris Cali: yang milik Luis.',
  },
  'sql-count-distinct': {
    explicacion: 'DISTINCT menghapus duplikat: Bogotá, Cali, dan Medellín berjumlah 3.',
  },
  'sql-completa-where': {
    explicacion:
      'WHERE memfilter baris. HAVING memfilter grup (setelah GROUP BY); IF dan WHEN tidak dipakai di sini.',
  },
  'sql-order-by': {
    explicacion: 'BY hilang: seharusnya ORDER BY nombre (baris 4).',
  },
  'sql-count-columna': {
    explicacion: 'COUNT(kolom) melewati NULL: Juan tidak punya usia, jadi hasilnya 3.',
  },
  'sql-group-by': {
    explicacion:
      'GROUP BY membuat satu grup per kota; Bogotá punya 2 pelanggan dan muncul pertama saat diurutkan menurun.',
  },
  'sql-igual-null': {
    explicacion:
      'Tidak ada yang sama dengan NULL (bahkan NULL sendiri): perbandingannya tidak diketahui dan tidak ada baris yang kembali. Tulis WHERE edad IS NULL.',
  },
  'sql-avg': {
    explicacion:
      'AVG mengabaikan NULL: (30 + 25 + 41) / 3 = 32. Beberapa mesin menampilkannya sebagai 32.0.',
  },
  'sql-having': {
    explicacion:
      'Untuk memfilter berdasarkan hasil fungsi agregat (COUNT) setelah GROUP BY, gunakan HAVING.',
  },
  'sql-coalesce': {
    explicacion:
      'COALESCE mengembalikan nilai pertama yang bukan NULL: usia Juan adalah NULL, jadi hasilnya 0.',
  },
  'sql-join-suma': {
    explicacion:
      'JOIN memasangkan setiap pesanan dengan pelanggannya; Ana punya dua pesanan (100 + 50) dan jumlah terbesar.',
  },
  'sql-left-join': {
    explicacion:
      'LEFT JOIN mempertahankan semua pelanggan: Ana muncul dua kali (dua pesanan) dan Luis, Eva, serta Juan masing-masing sekali: 5 baris.',
  },
  'sql-in-subconsulta': {
    explicacion:
      'Subquery mengembalikan beberapa baris (1, 1, 3): diperlukan IN. Dengan = sebagian besar mesin gagal karena mengharapkan satu nilai saja.',
  },
  'sql-agregado-where': {
    explicacion:
      'Fungsi agregat tidak bisa dipakai di WHERE (baris 3). Gunakan subquery: WHERE edad > (SELECT AVG(edad) FROM clientes).',
  },
  'sql-group-by-columna': {
    explicacion:
      'nombre tidak ada di GROUP BY maupun di dalam fungsi agregat (baris 1): PostgreSQL dan MySQL (dengan ONLY_FULL_GROUP_BY, yang menjadi default) menolaknya. SQLite mengizinkannya, tetapi nama yang dipilihnya bersifat acak.',
  },
  'git-init': {
    explicacion: 'git init membuat folder .git berisi repositori kosong.',
    pregunta: 'Perintah mana yang membuat repositori baru di folder saat ini?',
  },
  'git-status': {
    explicacion:
      'git status merangkum keadaan: perubahan yang belum di-stage dan yang sudah di-stage, serta file baru.',
    pregunta:
      'Perintah mana yang menampilkan file apa saja yang berubah dan mana yang sudah di-stage untuk commit?',
  },
  'git-commit-m': {
    explicacion: '-m (atau --message) memberikan pesan tanpa membuka editor.',
    pregunta: 'Buat commit dengan pesannya di baris yang sama:',
  },
  'git-push': {
    explicacion:
      'git push mengirim commit Anda ke remote. pull dan fetch melakukan kebalikannya: mengunduh.',
    pregunta: 'Perintah mana yang mengunggah commit Anda ke branch remote?',
  },
  'git-switch-c': {
    explicacion:
      'git switch -c membuat branch dan langsung berpindah ke sana. Dengan checkout dulunya git checkout -b.',
    pregunta: 'Buat branch dan pindah ke sana dalam satu langkah:',
  },
  'git-fetch': {
    explicacion: 'fetch hanya mengunduh; pull adalah fetch + merge (atau rebase).',
    pregunta:
      'Perintah mana yang mengunduh perubahan remote TANPA menggabungkannya ke branch Anda?',
  },
  'git-restore': {
    explicacion:
      'git restore file mengembalikan file ke versi yang sudah di-stage atau ke commit terakhir. reset --hard akan membuang SEMUA pekerjaan.',
    pregunta: 'Buang perubahan app.js yang BELUM di-stage:',
  },
  'git-restore-staged': {
    explicacion:
      '--staged hanya mengeluarkan file dari area staging; perubahannya tetap ada di folder kerja.',
    pregunta: 'Keluarkan app.js dari area staging tanpa kehilangan perubahannya:',
  },
  'git-stash': {
    explicacion: 'git stash menyimpannya ke samping; git stash pop mengembalikannya.',
    pregunta:
      'Simpan perubahan yang belum selesai ke samping untuk berpindah branch dan mengambilnya kembali nanti:',
  },
  'git-log-oneline': {
    explicacion:
      '--oneline menampilkan id singkat dan judul setiap commit. -1 hanya akan menampilkan yang terakhir.',
    pregunta: 'Tampilkan riwayat dengan satu baris per commit:',
  },
  'git-reset-soft': {
    explicacion:
      '--soft memundurkan branch satu commit dan membiarkan perubahan tetap ter-stage. --hard akan menghapusnya; revert akan membuat commit lain.',
    pregunta:
      'Batalkan commit terakhir (yang belum dipublikasikan) dengan tetap menyimpan perubahannya di staging:',
  },
  'git-revert': {
    explicacion:
      'revert membuat commit baru berisi perubahan kebalikannya: riwayat bersama tetap utuh, sehingga tidak ada yang kehilangan pekerjaan.',
    pregunta: 'Batalkan commit yang SUDAH dipublikasikan tanpa menulis ulang riwayat:',
  },
  'git-resuelto': {
    explicacion:
      'git add men-stage versi yang sudah diselesaikan; lalu git commit (atau git merge --continue) menyelesaikan merge.',
    pregunta:
      'Setelah mengedit file yang berkonflik saat merge, apa yang menandainya sebagai selesai?',
  },
  'git-amend': {
    explicacion:
      '--amend menggantikan commit terakhir; jangan gunakan pada commit yang sudah dibagikan.',
    pregunta: 'Ubah pesan commit terakhir (yang belum dipublikasikan):',
  },
  'git-cherry-pick': {
    explicacion: 'cherry-pick menerapkan perubahan commit itu sebagai commit baru di branch Anda.',
    pregunta: 'Ambil satu commit saja dari branch lain ke branch saat ini:',
  },
  'git-diff-staged': {
    explicacion:
      'git diff biasa membandingkan folder kerja dengan perubahan yang sudah di-stage; --staged (atau --cached) membandingkan perubahan yang sudah di-stage dengan commit terakhir.',
    pregunta: 'Lihat apa yang berubah antara perubahan yang di-stage dan commit terakhir:',
  },
};
