/**
 * Textos de «.htaccess → Nginx» (P8), en los 16 idiomas. `es` es la forma de referencia.
 */
const es = {
  tarjeta: {
    nombre: '.htaccess → Nginx',
    descripcion: 'Pasar las reglas de un .htaccess de Apache a la configuración de Nginx.',
  },
  claves: 'convertir migrar reglas servidor redirección',
  intro:
    'Pegue el contenido de un .htaccess y obtenga su equivalente para Nginx. Lo que no se puede convertir con seguridad se señala, no se adivina. No se cambia ningún archivo.',
  entrada: 'Contenido del .htaccess',
  marcador: 'Pegue aquí su .htaccess',
  largo: 'El texto es demasiado largo para convertirlo aquí.',
  resumen: (h: number, p: number) => `Convertidas: ${h}. Por revisar: ${p}.`,
  salida: 'Configuración para Nginx',
  donde:
    'Va dentro del bloque server { } de su sitio. Compruébela con «nginx -t» antes de recargar.',
  pendientes: 'Líneas sin convertir',
  linea: (n: number) => `Línea ${n}:`,
  motivos: {
    desconocida: 'No tiene un equivalente directo aquí: conviértala a mano si la necesita.',
    reglas: 'Esta combinación de condiciones y reglas necesita que la revise una persona.',
    php: 'Es un ajuste de PHP: va en php.ini, no en Nginx.',
    bloque: 'Es la alternativa para un Apache sin ese módulo: normalmente no hace falta.',
    sintaxis: 'Faltan datos o hay algo mal escrito en esta línea.',
  },
  revise: 'Tenga en cuenta',
  notas: {
    autorizacion: 'En Nginx, PHP ya recibe esas cabeceras: la regla que las pasaba no hace falta.',
    subidas:
      'El tamaño de las subidas se limita en dos sitios: en Nginx (ya incluido) y en php.ini.',
    cabeceras:
      'Si un bloque location tiene su propio add_header, Nginx no aplica en él los del bloque server.',
    claves: 'Compruebe que la ruta del archivo de claves existe en este equipo.',
    orden:
      'Ponga estos bloques location antes del de PHP: Nginx usa la primera expresión que coincide.',
  },
};

export type TextosHtaccess = typeof es;

const en: TextosHtaccess = {
  tarjeta: {
    nombre: '.htaccess → Nginx',
    descripcion: 'Turn the rules of an Apache .htaccess into Nginx configuration.',
  },
  claves: 'convert migrate rules server redirect',
  intro:
    'Paste the contents of an .htaccess and get its Nginx equivalent. Anything that cannot be converted safely is pointed out, not guessed. No file is changed.',
  entrada: 'Contents of the .htaccess',
  marcador: 'Paste your .htaccess here',
  largo: 'The text is too long to convert here.',
  resumen: (h, p) => `Converted: ${h}. To review: ${p}.`,
  salida: 'Nginx configuration',
  donde: 'It goes inside your site’s server { } block. Check it with “nginx -t” before reloading.',
  pendientes: 'Lines not converted',
  linea: (n) => `Line ${n}:`,
  motivos: {
    desconocida: 'It has no direct equivalent here: convert it by hand if you need it.',
    reglas: 'This combination of conditions and rules needs a person to review it.',
    php: 'It is a PHP setting: it goes in php.ini, not in Nginx.',
    bloque: 'It is the fallback for an Apache without that module: usually not needed.',
    sintaxis: 'Something is missing or misspelled on this line.',
  },
  revise: 'Keep in mind',
  notas: {
    autorizacion:
      'With Nginx, PHP already receives those headers: the rule that passed them is not needed.',
    subidas: 'Upload size is limited in two places: in Nginx (already included) and in php.ini.',
    cabeceras:
      'If a location block has its own add_header, Nginx does not apply the ones from the server block there.',
    claves: 'Check that the path of the password file exists on this computer.',
    orden:
      'Put these location blocks before the PHP one: Nginx uses the first expression that matches.',
  },
};

const fr: TextosHtaccess = {
  tarjeta: {
    nombre: '.htaccess → Nginx',
    descripcion: 'Passer les règles d’un .htaccess d’Apache à la configuration de Nginx.',
  },
  claves: 'convertir migrer règles serveur redirection',
  intro:
    'Collez le contenu d’un .htaccess et obtenez son équivalent pour Nginx. Ce qui ne peut pas être converti sûrement est signalé, pas deviné. Aucun fichier n’est modifié.',
  entrada: 'Contenu du .htaccess',
  marcador: 'Collez ici votre .htaccess',
  largo: 'Le texte est trop long pour être converti ici.',
  resumen: (h, p) => `Converties : ${h}. À vérifier : ${p}.`,
  salida: 'Configuration pour Nginx',
  donde:
    'Elle va dans le bloc server { } de votre site. Vérifiez-la avec « nginx -t » avant de recharger.',
  pendientes: 'Lignes non converties',
  linea: (n) => `Ligne ${n} :`,
  motivos: {
    desconocida: 'Pas d’équivalent direct ici : convertissez-la à la main si besoin.',
    reglas: 'Cette combinaison de conditions et de règles doit être revue par une personne.',
    php: 'C’est un réglage de PHP : il va dans php.ini, pas dans Nginx.',
    bloque: 'C’est la solution de repli pour un Apache sans ce module : souvent inutile.',
    sintaxis: 'Il manque quelque chose ou cette ligne est mal écrite.',
  },
  revise: 'À savoir',
  notas: {
    autorizacion:
      'Avec Nginx, PHP reçoit déjà ces en-têtes : la règle qui les transmettait est inutile.',
    subidas:
      'La taille des envois est limitée à deux endroits : dans Nginx (déjà inclus) et dans php.ini.',
    cabeceras:
      'Si un bloc location a son propre add_header, Nginx n’y applique pas ceux du bloc server.',
    claves: 'Vérifiez que le chemin du fichier de mots de passe existe sur cet ordinateur.',
    orden:
      'Placez ces blocs location avant celui de PHP : Nginx prend la première expression qui correspond.',
  },
};

const pt: TextosHtaccess = {
  tarjeta: {
    nombre: '.htaccess → Nginx',
    descripcion: 'Passar as regras de um .htaccess do Apache para a configuração do Nginx.',
  },
  claves: 'converter migrar regras servidor redirecionamento',
  intro:
    'Cole o conteúdo de um .htaccess e obtenha o equivalente para o Nginx. O que não pode ser convertido com segurança é assinalado, não adivinhado. Nenhum arquivo é alterado.',
  entrada: 'Conteúdo do .htaccess',
  marcador: 'Cole aqui o seu .htaccess',
  largo: 'O texto é longo demais para converter aqui.',
  resumen: (h, p) => `Convertidas: ${h}. Para revisar: ${p}.`,
  salida: 'Configuração para o Nginx',
  donde:
    'Vai dentro do bloco server { } do seu site. Verifique com “nginx -t” antes de recarregar.',
  pendientes: 'Linhas não convertidas',
  linea: (n) => `Linha ${n}:`,
  motivos: {
    desconocida: 'Não tem equivalente direto aqui: converta à mão se precisar.',
    reglas: 'Esta combinação de condições e regras precisa da revisão de uma pessoa.',
    php: 'É um ajuste do PHP: vai no php.ini, não no Nginx.',
    bloque: 'É a alternativa para um Apache sem esse módulo: normalmente não é necessária.',
    sintaxis: 'Falta algo ou há algo mal escrito nesta linha.',
  },
  revise: 'Leve em conta',
  notas: {
    autorizacion:
      'No Nginx, o PHP já recebe esses cabeçalhos: a regra que os passava não é necessária.',
    subidas:
      'O tamanho dos envios é limitado em dois lugares: no Nginx (já incluído) e no php.ini.',
    cabeceras:
      'Se um bloco location tem o seu próprio add_header, o Nginx não aplica nele os do bloco server.',
    claves: 'Verifique se o caminho do arquivo de senhas existe neste computador.',
    orden:
      'Coloque estes blocos location antes do de PHP: o Nginx usa a primeira expressão que coincide.',
  },
};

const de: TextosHtaccess = {
  tarjeta: {
    nombre: '.htaccess → Nginx',
    descripcion: 'Die Regeln einer Apache-.htaccess in eine Nginx-Konfiguration übertragen.',
  },
  claves: 'umwandeln migrieren regeln server weiterleitung',
  intro:
    'Fügen Sie den Inhalt einer .htaccess ein und erhalten Sie die Entsprechung für Nginx. Was sich nicht sicher umwandeln lässt, wird angezeigt und nicht erraten. Es wird keine Datei geändert.',
  entrada: 'Inhalt der .htaccess',
  marcador: 'Fügen Sie hier Ihre .htaccess ein',
  largo: 'Der Text ist zu lang, um ihn hier umzuwandeln.',
  resumen: (h, p) => `Umgewandelt: ${h}. Zu prüfen: ${p}.`,
  salida: 'Konfiguration für Nginx',
  donde:
    'Sie gehört in den server { }-Block Ihrer Website. Prüfen Sie sie vor dem Neuladen mit „nginx -t“.',
  pendientes: 'Nicht umgewandelte Zeilen',
  linea: (n) => `Zeile ${n}:`,
  motivos: {
    desconocida: 'Hier gibt es keine direkte Entsprechung: Wandeln Sie sie bei Bedarf von Hand um.',
    reglas: 'Diese Kombination aus Bedingungen und Regeln muss von einem Menschen geprüft werden.',
    php: 'Das ist eine PHP-Einstellung: Sie gehört in die php.ini, nicht in Nginx.',
    bloque: 'Das ist der Ersatz für einen Apache ohne dieses Modul: meist nicht nötig.',
    sintaxis: 'In dieser Zeile fehlt etwas oder ist etwas falsch geschrieben.',
  },
  revise: 'Bitte beachten',
  notas: {
    autorizacion:
      'Mit Nginx erhält PHP diese Header bereits: Die Regel, die sie weitergab, ist nicht nötig.',
    subidas:
      'Die Upload-Größe wird an zwei Stellen begrenzt: in Nginx (bereits enthalten) und in der php.ini.',
    cabeceras:
      'Hat ein location-Block ein eigenes add_header, wendet Nginx dort die aus dem server-Block nicht an.',
    claves: 'Prüfen Sie, ob der Pfad der Passwortdatei auf diesem Computer existiert.',
    orden:
      'Setzen Sie diese location-Blöcke vor den PHP-Block: Nginx nimmt den ersten passenden Ausdruck.',
  },
};

const hi: TextosHtaccess = {
  tarjeta: {
    nombre: '.htaccess → Nginx',
    descripcion: 'Apache की .htaccess के नियमों को Nginx कॉन्फ़िगरेशन में बदलें।',
  },
  claves: 'बदलें स्थानांतरण नियम सर्वर रीडायरेक्ट',
  intro:
    '.htaccess की सामग्री चिपकाएँ और Nginx के लिए उसका समकक्ष पाएँ। जो सुरक्षित रूप से नहीं बदला जा सकता, वह दिखाया जाता है, अनुमान नहीं लगाया जाता। कोई फ़ाइल नहीं बदली जाती।',
  entrada: '.htaccess की सामग्री',
  marcador: 'अपनी .htaccess यहाँ चिपकाएँ',
  largo: 'यह पाठ यहाँ बदलने के लिए बहुत लंबा है।',
  resumen: (h, p) => `बदली गईं: ${h}। जाँचने के लिए: ${p}।`,
  salida: 'Nginx के लिए कॉन्फ़िगरेशन',
  donde: 'यह आपकी साइट के server { } ब्लॉक के अंदर जाता है। रीलोड करने से पहले “nginx -t” से जाँचें।',
  pendientes: 'न बदली गई पंक्तियाँ',
  linea: (n) => `पंक्ति ${n}:`,
  motivos: {
    desconocida: 'यहाँ इसका सीधा समकक्ष नहीं है: ज़रूरत हो तो हाथ से बदलें।',
    reglas: 'शर्तों और नियमों के इस संयोजन को किसी व्यक्ति को जाँचना होगा।',
    php: 'यह PHP की सेटिंग है: यह php.ini में जाती है, Nginx में नहीं।',
    bloque: 'यह उस मॉड्यूल के बिना वाले Apache का विकल्प है: आम तौर पर ज़रूरी नहीं।',
    sintaxis: 'इस पंक्ति में कुछ छूटा है या गलत लिखा है।',
  },
  revise: 'ध्यान रखें',
  notas: {
    autorizacion: 'Nginx में PHP को ये हेडर पहले से मिलते हैं: उन्हें भेजने वाला नियम ज़रूरी नहीं।',
    subidas: 'अपलोड का आकार दो जगह सीमित होता है: Nginx में (पहले से शामिल) और php.ini में।',
    cabeceras:
      'अगर किसी location ब्लॉक का अपना add_header है, तो Nginx वहाँ server ब्लॉक वाले लागू नहीं करता।',
    claves: 'जाँचें कि पासवर्ड फ़ाइल का पथ इस कंप्यूटर पर मौजूद है।',
    orden: 'इन location ब्लॉकों को PHP वाले से पहले रखें: Nginx पहला मेल खाने वाला एक्सप्रेशन लेता है।',
  },
};

const id: TextosHtaccess = {
  tarjeta: {
    nombre: '.htaccess → Nginx',
    descripcion: 'Ubah aturan .htaccess Apache menjadi konfigurasi Nginx.',
  },
  claves: 'konversi migrasi aturan server pengalihan',
  intro:
    'Tempelkan isi .htaccess dan dapatkan padanannya untuk Nginx. Yang tidak bisa diubah dengan aman akan ditandai, bukan ditebak. Tidak ada file yang diubah.',
  entrada: 'Isi .htaccess',
  marcador: 'Tempelkan .htaccess Anda di sini',
  largo: 'Teks terlalu panjang untuk diubah di sini.',
  resumen: (h, p) => `Diubah: ${h}. Perlu ditinjau: ${p}.`,
  salida: 'Konfigurasi untuk Nginx',
  donde:
    'Letakkan di dalam blok server { } situs Anda. Periksa dengan “nginx -t” sebelum memuat ulang.',
  pendientes: 'Baris yang tidak diubah',
  linea: (n) => `Baris ${n}:`,
  motivos: {
    desconocida: 'Tidak ada padanan langsung di sini: ubah secara manual jika perlu.',
    reglas: 'Kombinasi syarat dan aturan ini perlu ditinjau oleh manusia.',
    php: 'Ini pengaturan PHP: tempatnya di php.ini, bukan di Nginx.',
    bloque: 'Ini cadangan untuk Apache tanpa modul itu: biasanya tidak diperlukan.',
    sintaxis: 'Ada yang kurang atau salah tulis di baris ini.',
  },
  revise: 'Perhatikan',
  notas: {
    autorizacion:
      'Di Nginx, PHP sudah menerima header tersebut: aturan yang meneruskannya tidak diperlukan.',
    subidas: 'Ukuran unggahan dibatasi di dua tempat: di Nginx (sudah termasuk) dan di php.ini.',
    cabeceras:
      'Jika blok location punya add_header sendiri, Nginx tidak menerapkan milik blok server di sana.',
    claves: 'Pastikan lokasi file kata sandi ada di komputer ini.',
    orden:
      'Letakkan blok location ini sebelum blok PHP: Nginx memakai ekspresi pertama yang cocok.',
  },
};

const it: TextosHtaccess = {
  tarjeta: {
    nombre: '.htaccess → Nginx',
    descripcion: 'Portare le regole di un .htaccess di Apache nella configurazione di Nginx.',
  },
  claves: 'convertire migrare regole server reindirizzamento',
  intro:
    'Incolli il contenuto di un .htaccess e ottenga l’equivalente per Nginx. Ciò che non si può convertire in sicurezza viene segnalato, non indovinato. Nessun file viene modificato.',
  entrada: 'Contenuto del .htaccess',
  marcador: 'Incolli qui il suo .htaccess',
  largo: 'Il testo è troppo lungo per convertirlo qui.',
  resumen: (h, p) => `Convertite: ${h}. Da rivedere: ${p}.`,
  salida: 'Configurazione per Nginx',
  donde:
    'Va dentro il blocco server { } del suo sito. La controlli con «nginx -t» prima di ricaricare.',
  pendientes: 'Righe non convertite',
  linea: (n) => `Riga ${n}:`,
  motivos: {
    desconocida: 'Qui non ha un equivalente diretto: la converta a mano se le serve.',
    reglas: 'Questa combinazione di condizioni e regole va rivista da una persona.',
    php: 'È un’impostazione di PHP: va in php.ini, non in Nginx.',
    bloque: 'È l’alternativa per un Apache senza quel modulo: di solito non serve.',
    sintaxis: 'In questa riga manca qualcosa o c’è un errore di scrittura.',
  },
  revise: 'Tenga presente',
  notas: {
    autorizacion:
      'Con Nginx, PHP riceve già quelle intestazioni: la regola che le passava non serve.',
    subidas:
      'La dimensione dei caricamenti è limitata in due punti: in Nginx (già inclusa) e in php.ini.',
    cabeceras:
      'Se un blocco location ha un proprio add_header, Nginx non vi applica quelli del blocco server.',
    claves: 'Verifichi che il percorso del file delle password esista su questo computer.',
    orden:
      'Metta questi blocchi location prima di quello di PHP: Nginx usa la prima espressione che corrisponde.',
  },
};

const ja: TextosHtaccess = {
  tarjeta: {
    nombre: '.htaccess → Nginx',
    descripcion: 'Apache の .htaccess のルールを Nginx の設定に変換します。',
  },
  claves: '変換 移行 ルール サーバー リダイレクト',
  intro:
    '.htaccess の内容を貼り付けると、Nginx 用の設定が得られます。安全に変換できないものは推測せずに示します。ファイルは変更されません。',
  entrada: '.htaccess の内容',
  marcador: 'ここに .htaccess を貼り付けてください',
  largo: 'テキストが長すぎるため、ここでは変換できません。',
  resumen: (h, p) => `変換済み: ${h}。要確認: ${p}。`,
  salida: 'Nginx の設定',
  donde:
    'サイトの server { } ブロックの中に入れます。再読み込みの前に「nginx -t」で確認してください。',
  pendientes: '変換されなかった行',
  linea: (n) => `${n} 行目:`,
  motivos: {
    desconocida: 'ここには直接対応するものがありません。必要なら手作業で変換してください。',
    reglas: 'この条件とルールの組み合わせは、人による確認が必要です。',
    php: 'PHP の設定です。Nginx ではなく php.ini に書きます。',
    bloque: 'そのモジュールがない Apache 向けの代替です。通常は不要です。',
    sintaxis: 'この行には不足または書き間違いがあります。',
  },
  revise: 'ご注意ください',
  notas: {
    autorizacion: 'Nginx では PHP がこれらのヘッダーを受け取るため、渡すためのルールは不要です。',
    subidas: 'アップロードのサイズは Nginx（反映済み）と php.ini の 2 か所で制限されます。',
    cabeceras:
      'location ブロックに独自の add_header があると、server ブロックのものはそこでは適用されません。',
    claves: 'パスワードファイルのパスがこのコンピューターにあるか確認してください。',
    orden:
      'これらの location ブロックは PHP のブロックより前に置いてください。Nginx は最初に一致した式を使います。',
  },
};

const ko: TextosHtaccess = {
  tarjeta: {
    nombre: '.htaccess → Nginx',
    descripcion: 'Apache .htaccess의 규칙을 Nginx 설정으로 바꿉니다.',
  },
  claves: '변환 이전 규칙 서버 리디렉션',
  intro:
    '.htaccess 내용을 붙여넣으면 Nginx에 맞는 설정을 얻습니다. 안전하게 변환할 수 없는 것은 추측하지 않고 표시합니다. 어떤 파일도 바뀌지 않습니다.',
  entrada: '.htaccess 내용',
  marcador: '여기에 .htaccess를 붙여넣으세요',
  largo: '텍스트가 너무 길어 여기서 변환할 수 없습니다.',
  resumen: (h, p) => `변환됨: ${h}. 검토 필요: ${p}.`,
  salida: 'Nginx 설정',
  donde: '사이트의 server { } 블록 안에 넣으세요. 다시 불러오기 전에 “nginx -t”로 확인하세요.',
  pendientes: '변환되지 않은 줄',
  linea: (n) => `${n}번째 줄:`,
  motivos: {
    desconocida: '여기에는 직접 대응하는 것이 없습니다. 필요하면 직접 변환하세요.',
    reglas: '이 조건과 규칙의 조합은 사람이 검토해야 합니다.',
    php: 'PHP 설정입니다. Nginx가 아니라 php.ini에 넣습니다.',
    bloque: '그 모듈이 없는 Apache를 위한 대안입니다. 보통은 필요 없습니다.',
    sintaxis: '이 줄에 빠진 것이 있거나 잘못 쓴 것이 있습니다.',
  },
  revise: '알아두세요',
  notas: {
    autorizacion: 'Nginx에서는 PHP가 이미 그 헤더를 받습니다. 전달하던 규칙은 필요 없습니다.',
    subidas: '업로드 크기는 두 곳에서 제한됩니다: Nginx(이미 포함)와 php.ini입니다.',
    cabeceras:
      'location 블록에 자체 add_header가 있으면 Nginx는 그 안에서 server 블록의 것을 적용하지 않습니다.',
    claves: '비밀번호 파일의 경로가 이 컴퓨터에 있는지 확인하세요.',
    orden: '이 location 블록들을 PHP 블록보다 앞에 두세요. Nginx는 처음 일치하는 식을 사용합니다.',
  },
};

const nl: TextosHtaccess = {
  tarjeta: {
    nombre: '.htaccess → Nginx',
    descripcion: 'De regels van een Apache-.htaccess omzetten naar Nginx-configuratie.',
  },
  claves: 'omzetten migreren regels server doorverwijzing',
  intro:
    'Plak de inhoud van een .htaccess en krijg het equivalent voor Nginx. Wat niet veilig kan worden omgezet, wordt aangegeven en niet geraden. Er wordt geen bestand gewijzigd.',
  entrada: 'Inhoud van de .htaccess',
  marcador: 'Plak hier uw .htaccess',
  largo: 'De tekst is te lang om hier om te zetten.',
  resumen: (h, p) => `Omgezet: ${h}. Na te kijken: ${p}.`,
  salida: 'Configuratie voor Nginx',
  donde:
    'Dit hoort in het server { }-blok van uw site. Controleer het met “nginx -t” voordat u herlaadt.',
  pendientes: 'Niet-omgezette regels',
  linea: (n) => `Regel ${n}:`,
  motivos: {
    desconocida: 'Hier is geen directe tegenhanger: zet het zo nodig met de hand om.',
    reglas: 'Deze combinatie van voorwaarden en regels moet door een mens worden bekeken.',
    php: 'Dit is een PHP-instelling: die hoort in php.ini, niet in Nginx.',
    bloque: 'Dit is het alternatief voor een Apache zonder die module: meestal niet nodig.',
    sintaxis: 'Er ontbreekt iets of er staat een schrijffout in deze regel.',
  },
  revise: 'Houd hier rekening mee',
  notas: {
    autorizacion: 'Bij Nginx ontvangt PHP die headers al: de regel die ze doorgaf is niet nodig.',
    subidas:
      'De uploadgrootte wordt op twee plaatsen beperkt: in Nginx (al opgenomen) en in php.ini.',
    cabeceras:
      'Heeft een location-blok een eigen add_header, dan past Nginx daar die van het server-blok niet toe.',
    claves: 'Controleer of het pad van het wachtwoordbestand op deze computer bestaat.',
    orden:
      'Zet deze location-blokken vóór dat van PHP: Nginx gebruikt de eerste expressie die past.',
  },
};

const pl: TextosHtaccess = {
  tarjeta: {
    nombre: '.htaccess → Nginx',
    descripcion: 'Przenieś reguły z pliku .htaccess Apache do konfiguracji Nginx.',
  },
  claves: 'konwersja migracja reguły serwer przekierowanie',
  intro:
    'Wklej zawartość .htaccess, aby otrzymać odpowiednik dla Nginx. To, czego nie da się bezpiecznie przekształcić, jest wskazywane, a nie zgadywane. Żaden plik nie jest zmieniany.',
  entrada: 'Zawartość .htaccess',
  marcador: 'Wklej tutaj swój .htaccess',
  largo: 'Tekst jest zbyt długi, aby go tu przekształcić.',
  resumen: (h, p) => `Przekształcone: ${h}. Do sprawdzenia: ${p}.`,
  salida: 'Konfiguracja dla Nginx',
  donde:
    'Umieść ją w bloku server { } swojej witryny. Przed przeładowaniem sprawdź ją poleceniem „nginx -t”.',
  pendientes: 'Nieprzekształcone wiersze',
  linea: (n) => `Wiersz ${n}:`,
  motivos: {
    desconocida: 'Nie ma tu bezpośredniego odpowiednika: w razie potrzeby przekształć ręcznie.',
    reglas: 'To połączenie warunków i reguł musi sprawdzić człowiek.',
    php: 'To ustawienie PHP: należy do php.ini, a nie do Nginx.',
    bloque: 'To wariant dla Apache bez tego modułu: zwykle nie jest potrzebny.',
    sintaxis: 'W tym wierszu czegoś brakuje lub coś jest źle zapisane.',
  },
  revise: 'Warto wiedzieć',
  notas: {
    autorizacion:
      'W Nginx PHP już otrzymuje te nagłówki: reguła, która je przekazywała, nie jest potrzebna.',
    subidas:
      'Rozmiar przesyłanych plików jest ograniczany w dwóch miejscach: w Nginx (już uwzględnione) i w php.ini.',
    cabeceras:
      'Jeśli blok location ma własny add_header, Nginx nie stosuje w nim tych z bloku server.',
    claves: 'Sprawdź, czy ścieżka pliku z hasłami istnieje na tym komputerze.',
    orden:
      'Umieść te bloki location przed blokiem PHP: Nginx używa pierwszego pasującego wyrażenia.',
  },
};

const ru: TextosHtaccess = {
  tarjeta: {
    nombre: '.htaccess → Nginx',
    descripcion: 'Перенести правила .htaccess из Apache в конфигурацию Nginx.',
  },
  claves: 'преобразовать перенос правила сервер перенаправление',
  intro:
    'Вставьте содержимое .htaccess и получите аналог для Nginx. Что нельзя безопасно преобразовать, будет указано, а не угадано. Никакие файлы не меняются.',
  entrada: 'Содержимое .htaccess',
  marcador: 'Вставьте сюда ваш .htaccess',
  largo: 'Текст слишком длинный, чтобы преобразовать его здесь.',
  resumen: (h, p) => `Преобразовано: ${h}. Проверить: ${p}.`,
  salida: 'Конфигурация для Nginx',
  donde:
    'Она помещается внутрь блока server { } вашего сайта. Проверьте её командой «nginx -t» перед перезагрузкой.',
  pendientes: 'Непреобразованные строки',
  linea: (n) => `Строка ${n}:`,
  motivos: {
    desconocida: 'Здесь нет прямого аналога: при необходимости преобразуйте вручную.',
    reglas: 'Это сочетание условий и правил должен проверить человек.',
    php: 'Это настройка PHP: её место в php.ini, а не в Nginx.',
    bloque: 'Это запасной вариант для Apache без этого модуля: обычно он не нужен.',
    sintaxis: 'В этой строке чего-то не хватает или есть ошибка.',
  },
  revise: 'Учтите',
  notas: {
    autorizacion:
      'В Nginx PHP уже получает эти заголовки: правило, которое их передавало, не нужно.',
    subidas: 'Размер загрузок ограничивается в двух местах: в Nginx (уже включено) и в php.ini.',
    cabeceras:
      'Если у блока location есть свой add_header, Nginx не применяет в нём заголовки блока server.',
    claves: 'Проверьте, что путь к файлу паролей существует на этом компьютере.',
    orden:
      'Поместите эти блоки location перед блоком PHP: Nginx берёт первое подходящее выражение.',
  },
};

const tr: TextosHtaccess = {
  tarjeta: {
    nombre: '.htaccess → Nginx',
    descripcion: 'Apache .htaccess kurallarını Nginx yapılandırmasına dönüştürün.',
  },
  claves: 'dönüştür taşıma kurallar sunucu yönlendirme',
  intro:
    'Bir .htaccess içeriğini yapıştırın ve Nginx karşılığını alın. Güvenle dönüştürülemeyenler tahmin edilmez, gösterilir. Hiçbir dosya değiştirilmez.',
  entrada: '.htaccess içeriği',
  marcador: '.htaccess içeriğinizi buraya yapıştırın',
  largo: 'Metin burada dönüştürmek için çok uzun.',
  resumen: (h, p) => `Dönüştürülen: ${h}. Gözden geçirilecek: ${p}.`,
  salida: 'Nginx yapılandırması',
  donde:
    'Sitenizin server { } bloğunun içine girer. Yeniden yüklemeden önce “nginx -t” ile denetleyin.',
  pendientes: 'Dönüştürülmeyen satırlar',
  linea: (n) => `Satır ${n}:`,
  motivos: {
    desconocida: 'Burada doğrudan karşılığı yok: gerekirse elle dönüştürün.',
    reglas: 'Bu koşul ve kural birleşimini bir kişinin gözden geçirmesi gerekir.',
    php: 'Bu bir PHP ayarıdır: Nginx’e değil, php.ini dosyasına yazılır.',
    bloque: 'O modülün olmadığı Apache için bir seçenektir: genellikle gerekmez.',
    sintaxis: 'Bu satırda eksik ya da yanlış yazılmış bir şey var.',
  },
  revise: 'Aklınızda bulunsun',
  notas: {
    autorizacion: 'Nginx’te PHP bu başlıkları zaten alır: onları ileten kural gerekmez.',
    subidas: 'Yükleme boyutu iki yerde sınırlanır: Nginx’te (zaten eklendi) ve php.ini’de.',
    cabeceras:
      'Bir location bloğunun kendi add_header satırı varsa Nginx orada server bloğundakileri uygulamaz.',
    claves: 'Parola dosyası yolunun bu bilgisayarda var olduğunu denetleyin.',
    orden: 'Bu location bloklarını PHP bloğundan önce koyun: Nginx eşleşen ilk ifadeyi kullanır.',
  },
};

const uk: TextosHtaccess = {
  tarjeta: {
    nombre: '.htaccess → Nginx',
    descripcion: 'Перенести правила .htaccess з Apache до конфігурації Nginx.',
  },
  claves: 'перетворити перенесення правила сервер переспрямування',
  intro:
    'Вставте вміст .htaccess і отримайте відповідник для Nginx. Те, що не можна безпечно перетворити, буде вказано, а не вгадано. Жоден файл не змінюється.',
  entrada: 'Вміст .htaccess',
  marcador: 'Вставте сюди ваш .htaccess',
  largo: 'Текст задовгий, щоб перетворити його тут.',
  resumen: (h, p) => `Перетворено: ${h}. Перевірити: ${p}.`,
  salida: 'Конфігурація для Nginx',
  donde:
    'Вона розміщується всередині блоку server { } вашого сайту. Перевірте її командою «nginx -t» перед перезавантаженням.',
  pendientes: 'Неперетворені рядки',
  linea: (n) => `Рядок ${n}:`,
  motivos: {
    desconocida: 'Тут немає прямого відповідника: за потреби перетворіть вручну.',
    reglas: 'Це поєднання умов і правил має перевірити людина.',
    php: 'Це налаштування PHP: його місце у php.ini, а не в Nginx.',
    bloque: 'Це запасний варіант для Apache без цього модуля: зазвичай він не потрібен.',
    sintaxis: 'У цьому рядку чогось бракує або є помилка.',
  },
  revise: 'Зважте',
  notas: {
    autorizacion: 'У Nginx PHP вже отримує ці заголовки: правило, яке їх передавало, не потрібне.',
    subidas: 'Розмір завантажень обмежується у двох місцях: у Nginx (уже додано) і в php.ini.',
    cabeceras:
      'Якщо блок location має власний add_header, Nginx не застосовує в ньому заголовки блоку server.',
    claves: 'Перевірте, що шлях до файлу паролів існує на цьому комп’ютері.',
    orden: 'Розмістіть ці блоки location перед блоком PHP: Nginx бере перший відповідний вираз.',
  },
};

const zh: TextosHtaccess = {
  tarjeta: {
    nombre: '.htaccess → Nginx',
    descripcion: '把 Apache 的 .htaccess 规则转换为 Nginx 配置。',
  },
  claves: '转换 迁移 规则 服务器 重定向',
  intro:
    '粘贴 .htaccess 的内容，即可得到对应的 Nginx 配置。无法安全转换的内容会标出，不会猜测。不会更改任何文件。',
  entrada: '.htaccess 的内容',
  marcador: '在此粘贴您的 .htaccess',
  largo: '文本太长，无法在此转换。',
  resumen: (h, p) => `已转换：${h}。待检查：${p}。`,
  salida: 'Nginx 配置',
  donde: '请放在您网站的 server { } 块内。重新加载前请用“nginx -t”检查。',
  pendientes: '未转换的行',
  linea: (n) => `第 ${n} 行：`,
  motivos: {
    desconocida: '这里没有直接对应的写法：如有需要请手动转换。',
    reglas: '这组条件和规则需要人工检查。',
    php: '这是 PHP 设置：应写在 php.ini 中，而不是 Nginx。',
    bloque: '这是为没有该模块的 Apache 准备的备用方案：通常不需要。',
    sintaxis: '这一行缺少内容或书写有误。',
  },
  revise: '请注意',
  notas: {
    autorizacion: '在 Nginx 中，PHP 已能收到这些请求头：传递它们的规则不再需要。',
    subidas: '上传大小在两处受限：Nginx（已包含）和 php.ini。',
    cabeceras: '如果某个 location 块有自己的 add_header，Nginx 不会在其中应用 server 块的设置。',
    claves: '请确认密码文件的路径在这台电脑上存在。',
    orden: '请把这些 location 块放在 PHP 块之前：Nginx 使用第一个匹配的表达式。',
  },
};

export const textosHtaccess = { es, en, fr, pt, de, hi, id, it, ja, ko, nl, pl, ru, tr, uk, zh };
