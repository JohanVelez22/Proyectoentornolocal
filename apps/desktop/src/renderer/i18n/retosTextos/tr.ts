import type { TextosRetos } from './tipos';

/** Explicaciones y preguntas de los retos en este idioma, traducidas del inglés. */
export const retosTr: TextosRetos = {
  'js-typeof-null': {
    explicacion:
      'typeof null "object" döndürür: uyumluluk için korunan, JavaScript\'in tarihsel bir hatasıdır.',
  },
  'js-suma-texto': {
    explicacion:
      '+ işlecinin işlenenlerinden biri metinse + birleştirir: 1, "1" olur ve sonuç "12" çıkar.',
  },
  'js-length': {
    explicacion: "length öğe sayısıdır: 3. İndeksler 0'dan 2'ye kadar gider.",
  },
  'js-join': {
    explicacion:
      'join, öğeleri verilen ayırıcıyla tek bir metne dönüştürür. split ise bunun tersini yapar (bir metin üzerinde).',
  },
  'js-const': {
    explicacion:
      'const ile tanımlanan değer yeniden atanamaz: 2. satır TypeError fırlatır. Değer değişecekse let kullanın.',
  },
  'js-coma-flotante': {
    explicacion:
      "Sayılar ikili kayan noktalıdır: 0.1 + 0.2 sonucu 0.30000000000000004 olur, yani 0.3'e eşit değildir.",
  },
  'js-sort': {
    explicacion:
      'İşlevsiz sort() metin olarak karşılaştırır: "10", "2"\'den önce gelir. Sayılar için: sort((a, b) => a - b).',
  },
  'js-bloque': {
    explicacion:
      "let blok kapsamlıdır: süslü parantezlerin içindeki x farklı bir değişkendir. Dışarıda değer hâlâ 5'tir.",
  },
  'js-filter': {
    explicacion:
      'filter, koşulu sağlayan öğelerden yeni bir dizi döndürür. map hepsini dönüştürürdü; find yalnızca ilkini döndürür.',
  },
  'js-undefined-prop': {
    explicacion:
      "usuario.direccion undefined'dır ve undefined üzerinde .calle okumak TypeError fırlatır. usuario.direccion?.calle bunu önler.",
  },
  'js-multiplica-texto': {
    explicacion: '+\'nın aksine * işleci her zaman sayıya dönüştürür: "5" * "2" sonucu 10\'dur.',
  },
  'js-typeof-nan': {
    explicacion:
      'NaN («sayı değil») tuhaf biçimde number türünde bir değerdir. Bunu algılamak için Number.isNaN() kullanın.',
  },
  'js-var-timeout': {
    explicacion:
      "var her döngü turu için ayrı bir değişken oluşturmaz: setTimeout çağrıları çalıştığında döngü bitmiştir ve i değeri 3'tür. let ile 0 1 2 yazdırılırdı.",
  },
  'js-microtarea': {
    explicacion:
      "Çözümlenmiş bir promise'in then'i, mevcut kod bittikten sonra mikro görev olarak çalışır: önce a ve c, sonra b.",
  },
  'js-spread': {
    explicacion:
      "Yayma sözdizimi (...) original'in özelliklerini kopyalar; sonrasında yazılan edad onun üzerine yazar.",
  },
  'js-await': {
    explicacion:
      'async bir işlev promise döndürür: 4. satırda await eksik (const valor = await cargar();). Onsuz «[object Promise]1» yazdırılır.',
  },
  'py-len': {
    explicacion: 'len metindeki karakterleri sayar: h, o, l, a yani 4.',
  },
  'py-division-entera': {
    explicacion:
      "// tam sayı bölmesidir (aşağı yuvarlar): 7 // 2 sonucu 3'tür. Normal bölme 7 / 2 ise 3.5 verirdi.",
  },
  'py-repetir': {
    explicacion: 'Bir metni tam sayıyla çarpmak onu tekrarlar: "ab" üç kez.',
  },
  'py-append': {
    explicacion:
      'append listenin sonuna ekler. Python listelerinde push yoktur; add kümelere aittir, insert ise ayrıca bir konum ister.',
  },
  'py-dos-puntos': {
    explicacion: "if'in sonundaki iki nokta eksik (2. satır): if edad >= 18:",
  },
  'py-indice-negativo': {
    explicacion: 'Negatif indeksler sondan sayar: -1 son öğedir.',
  },
  'py-bool-vacio': {
    explicacion: "Boş metin, Python'da 0, None, [] ve {} gibi «yanlış» sayılır.",
  },
  'py-potencia': {
    explicacion:
      "** üs almadır. Python'da ^ bit düzeyinde özel veya (XOR) işlemidir, üs alma değil.",
  },
  'py-str-int': {
    explicacion:
      'Bir metinle bir tam sayı toplanamaz (4. satırda TypeError). f"Total: {total}" ya da str(total) kullanın.',
  },
  'py-flotante': {
    explicacion:
      'Çoğu dilde olduğu gibi 0.1 + 0.2 sonucu 0.30000000000000004 olur. Ondalık sayıları karşılaştırmak için math.isclose() kullanın.',
  },
  'py-comprension-if': {
    explicacion: "i % 2 tek sayılar için 1'dir (doğru): 0'dan 4'e kadar geriye 1 ve 3 kalır.",
  },
  'py-sorted': {
    explicacion:
      'sorted() yeni bir liste döndürür ve asıl listeye dokunmaz. numeros.sort() ise onu değiştirirdi (ve None döndürürdü).',
  },
  'py-defecto-mutable': {
    explicacion:
      'Varsayılan [] işlev tanımlanırken yalnızca bir kez oluşturulur ve çağrılar arasında paylaşılır. lista=None kullanın ve listeyi içeride oluşturun.',
  },
  'py-referencia': {
    explicacion:
      'b = a listeyi kopyalamaz: iki ad da aynı listeyi gösterir. Kopyalamak için a.copy() veya list(a) kullanın.',
  },
  'py-items': {
    explicacion:
      "items() nombre ve edad'a açılan (anahtar, değer) çiftleri verir. entries Python'da yoktur.",
  },
  'py-global': {
    explicacion:
      'contador işlevin içinde atandığında Python onu yerel sayar; bu yüzden 3. satır, henüz değeri yokken okur (UnboundLocalError). global contador gerekir.',
  },
  'php-strlen': {
    explicacion: 'strlen metnin uzunluğunu döndürür: 4.',
  },
  'php-suma-texto': {
    explicacion:
      'PHP\'de + her zaman toplamadır: sayısal metin "5", 5 olur. Metinler nokta (.) ile birleştirilir.',
  },
  'php-interpolacion': {
    explicacion:
      'Çift tırnak içinde PHP değişkenleri yerine koyar. Tek tırnakla «Hola $nombre» yazdırılırdı.',
  },
  'php-count': {
    explicacion:
      'count() bir dizinin öğelerini sayar. strlen metinler içindir; length ve size PHP işlevi değildir.',
  },
  'php-punto-y-coma': {
    explicacion:
      '2. satırın sonunda noktalı virgül eksik. PHP sorunu 3. satırda fark ettiği için orayı bildirir («unexpected token echo»).',
  },
  'php-division': {
    explicacion:
      'Bölme tam değilse / ondalık sayı döndürür: 2.5. Tam sayı bölmesi için intdiv(10, 4) kullanın.',
  },
  'php-comparacion-8': {
    explicacion:
      'PHP 8\'den beri bir sayı ile sayısal olmayan bir metin karşılaştırılırken ikisi de metin olarak karşılaştırılır: "0", "a" değildir. PHP 7\'de true veriyordu.',
  },
  'php-precedencia-punto': {
    explicacion:
      "PHP 8'den beri + ve - noktadan daha yüksek önceliklidir: önce 3 + 2 hesaplanır, sonra birleştirilir. PHP 7'de bu bir tür hatasıydı.",
  },
  'php-array-filter': {
    explicacion:
      "=== değeri ve türü karşılaştırır: çift sayıların kalanı 0'dır. Tek = atama olurdu ve burada sözdizimi hatasıdır.",
  },
  'php-argumentos': {
    explicacion:
      'doble() bir argüman ister ve 5. satırda hiç argümansız çağrılıyor: ArgumentCountError.',
  },
  'php-repeat': {
    explicacion:
      'str_repeat «ab» metnini iki kez tekrarlar, strtoupper «c» harfini büyütür; nokta ikisini birleştirir.',
  },
  'php-referencia-foreach': {
    explicacion:
      "İlk foreach'ten sonra $v hâlâ $a[2]'ye bir referanstır. İkinci foreach her değeri $a[2]'ye yazar: önce 1, sonra 2, sonra kendi değeri (2). Referansla yapılan bir foreach'ten sonra unset($v) çağırın.",
  },
  'php-intdiv': {
    explicacion:
      "intdiv(7, 2) sonucu 3'tür ve % noktadan daha yüksek önceliklidir: 7 % 3 sonucu 1'dir. Sonuç «3 1».",
  },
  'php-null-coalescing': {
    explicacion: '?? soldaki değer tanımlıysa ve null değilse onu döndürür; aksi hâlde sağdakini.',
  },
  'php-promocion': {
    explicacion:
      "Kurucu özellik yükseltme (PHP 8), yalnızca görünürlüğü yazarak $x'i hem tanımlar hem atar: public int $x.",
  },
  'php-privada': {
    explicacion:
      "Özellik private'tır: sınıfın dışında okunamaz (6. satır, «Cannot access private property»). Bir getNombre() yöntemi ekleyin veya özelliği public yapın.",
  },
  'sql-count': {
    explicacion: 'COUNT(*) NULL içerenler dahil tüm satırları sayar: 4.',
  },
  'sql-where': {
    explicacion: "WHERE yalnızca Cali satırlarını bırakır: Luis'inkini.",
  },
  'sql-count-distinct': {
    explicacion: 'DISTINCT tekrarları kaldırır: Bogotá, Cali ve Medellín yani 3.',
  },
  'sql-completa-where': {
    explicacion:
      "WHERE satırları süzer. HAVING grupları süzer (GROUP BY'dan sonra); IF ve WHEN buraya yazılmaz.",
  },
  'sql-order-by': {
    explicacion: 'BY eksik: doğrusu ORDER BY nombre (4. satır).',
  },
  'sql-count-columna': {
    explicacion: "COUNT(sütun) NULL değerleri atlar: Juan'ın yaşı yok, bu yüzden sonuç 3.",
  },
  'sql-group-by': {
    explicacion:
      "GROUP BY her şehir için bir grup oluşturur; Bogotá'nın 2 müşterisi vardır ve büyükten küçüğe sıralanınca ilk sırada gelir.",
  },
  'sql-igual-null': {
    explicacion:
      "Hiçbir şey NULL'a eşit değildir (NULL bile): karşılaştırma bilinmeyen sonucunu verir ve hiçbir satır dönmez. Doğrusu WHERE edad IS NULL.",
  },
  'sql-avg': {
    explicacion:
      'AVG NULL değerleri yok sayar: (30 + 25 + 41) / 3 = 32. Bazı veritabanı motorları bunu 32.0 olarak gösterir.',
  },
  'sql-having': {
    explicacion:
      "GROUP BY'dan sonra bir toplama işlevinin (COUNT) sonucuna göre süzmek için HAVING kullanılır.",
  },
  'sql-coalesce': {
    explicacion:
      "COALESCE, NULL olmayan ilk değeri döndürür: Juan'ın yaşı NULL olduğundan sonuç 0'dır.",
  },
  'sql-join-suma': {
    explicacion:
      "JOIN her siparişi müşterisiyle eşleştirir; Ana'nın iki siparişi vardır (100 + 50) ve en büyük toplama sahiptir.",
  },
  'sql-left-join': {
    explicacion:
      'LEFT JOIN tüm müşterileri korur: Ana iki kez görünür (iki sipariş), Luis, Eva ve Juan ise birer kez: 5 satır.',
  },
  'sql-in-subconsulta': {
    explicacion:
      'Alt sorgu birkaç satır döndürür (1, 1, 3): IN gerekir. = ile çoğu motor hata verir, çünkü tek bir değer bekler.',
  },
  'sql-agregado-where': {
    explicacion:
      'Toplama işlevleri WHERE içinde kullanılamaz (3. satır). Alt sorgu kullanın: WHERE edad > (SELECT AVG(edad) FROM clientes).',
  },
  'sql-group-by-columna': {
    explicacion:
      'nombre ne GROUP BY içinde ne de bir toplama işlevinin içinde (1. satır): PostgreSQL ve MySQL (varsayılan olan ONLY_FULL_GROUP_BY ile) bunu reddeder. SQLite izin verir, ancak seçtiği ad rastgeledir.',
  },
  'git-init': {
    explicacion: 'git init, boş bir depo içeren .git klasörünü oluşturur.',
    pregunta: 'Hangi komut geçerli klasörde yeni bir depo oluşturur?',
  },
  'git-status': {
    explicacion:
      'git status durumu özetler: hazırlanmamış ve hazırlanmış değişiklikleri ve yeni dosyaları.',
    pregunta:
      'Hangi komut hangi dosyaların değiştiğini ve hangilerinin commit için hazırlandığını gösterir?',
  },
  'git-commit-m': {
    explicacion: '-m (veya --message) düzenleyiciyi açmadan mesajı verir.',
    pregunta: 'Mesajıyla birlikte aynı satırda bir commit yapın:',
  },
  'git-push': {
    explicacion:
      "git push commit'lerinizi uzak depoya gönderir. pull ve fetch bunun tersini yapar: indirirler.",
    pregunta: "Hangi komut commit'lerinizi uzak dala yükler?",
  },
  'git-switch-c': {
    explicacion: 'git switch -c dalı oluşturur ve ona geçer. checkout ile bu git checkout -b idi.',
    pregunta: 'Tek adımda bir dal oluşturun ve ona geçin:',
  },
  'git-fetch': {
    explicacion: "fetch yalnızca indirir; pull ise fetch + merge'dür (veya rebase).",
    pregunta: 'Hangi komut uzak değişiklikleri dalınızla BİRLEŞTİRMEDEN indirir?',
  },
  'git-restore': {
    explicacion:
      "git restore dosya, dosyayı hazırlanmış sürüme ya da son commit'e döndürür. reset --hard TÜM çalışmayı silerdi.",
    pregunta: 'app.js içindeki HAZIRLANMAMIŞ değişiklikleri atın:',
  },
  'git-restore-staged': {
    explicacion:
      '--staged dosyayı yalnızca hazırlık alanından çıkarır; değişiklikler çalışma klasöründe kalır.',
    pregunta: 'Değişikliklerini kaybetmeden app.js dosyasını hazırlık alanından çıkarın:',
  },
  'git-stash': {
    explicacion: 'git stash onları kenara alır; git stash pop geri getirir.',
    pregunta: 'Yarım kalmış değişiklikleri kenara alıp dal değiştirin ve sonra geri getirin:',
  },
  'git-log-oneline': {
    explicacion:
      "--oneline her commit'in kısa kimliğini ve başlığını gösterir. -1 yalnızca sonuncuyu gösterirdi.",
    pregunta: 'Geçmişi commit başına bir satırla gösterin:',
  },
  'git-reset-soft': {
    explicacion:
      '--soft dalı bir commit geri taşır ve değişiklikleri hazırlanmış tutar. --hard onları silerdi; revert ise başka bir commit oluştururdu.',
    pregunta: "Son (henüz yayımlanmamış) commit'i, değişikliklerini hazırlanmış tutarak geri alın:",
  },
  'git-revert': {
    explicacion:
      'revert, tersini yapan yeni bir commit oluşturur: paylaşılan geçmiş olduğu gibi kalır, bu yüzden kimse çalışma kaybetmez.',
    pregunta: "Geçmişi yeniden yazmadan, ZATEN yayımlanmış bir commit'i geri alın:",
  },
  'git-resuelto': {
    explicacion:
      'git add çözülmüş sürümü hazırlar; ardından git commit (veya git merge --continue) birleştirmeyi tamamlar.',
    pregunta:
      'Bir merge sırasında çakışmalı bir dosyayı düzenledikten sonra onu çözülmüş olarak ne işaretler?',
  },
  'git-amend': {
    explicacion: "--amend son commit'in yerine geçer; zaten paylaşılmış commit'lerde kullanmayın.",
    pregunta: "Son (henüz yayımlanmamış) commit'in mesajını değiştirin:",
  },
  'git-cherry-pick': {
    explicacion:
      "cherry-pick o commit'in değişikliklerini dalınızda yeni bir commit olarak uygular.",
    pregunta: "Başka bir daldan tek bir commit'i geçerli dala getirin:",
  },
  'git-diff-staged': {
    explicacion:
      'Yalın git diff çalışma klasörünü hazırlanmış değişikliklerle karşılaştırır; --staged (veya --cached) hazırlanmışları son commit ile karşılaştırır.',
    pregunta: 'Hazırlanmış değişiklikler ile son commit arasında neyin değiştiğini görün:',
  },
};
