import type { TextosRetos } from './tipos';

/** Explicaciones y preguntas de los retos en este idioma, traducidas del inglés. */
export const retosHi: TextosRetos = {
  'js-typeof-null': {
    explicacion:
      'typeof null "object" लौटाता है: यह JavaScript की एक पुरानी गलती है, जिसे संगतता (compatibility) के लिए जस का तस रखा गया है।',
  },
  'js-suma-texto': {
    explicacion:
      'अगर + के किसी एक ऑपरेंड में स्ट्रिंग (string) हो, तो + दोनों को जोड़कर एक स्ट्रिंग बनाता है: 1 बदलकर "1" हो जाता है और नतीजा "12" आता है।',
  },
  'js-length': {
    explicacion: 'length तत्वों की संख्या है: 3। इंडेक्स 0 से 2 तक चलते हैं।',
  },
  'js-join': {
    explicacion:
      'join तत्वों को दिए गए विभाजक (separator) के साथ जोड़कर एक स्ट्रिंग बनाता है। split इसका उल्टा करता है (स्ट्रिंग पर)।',
  },
  'js-const': {
    explicacion:
      'const को दोबारा असाइन नहीं किया जा सकता: दूसरी पंक्ति TypeError देती है। अगर मान बदलना हो तो let इस्तेमाल करें।',
  },
  'js-coma-flotante': {
    explicacion:
      'संख्याएँ बाइनरी फ़्लोटिंग पॉइंट में होती हैं: 0.1 + 0.2 का नतीजा 0.30000000000000004 है, इसलिए यह 0.3 के बराबर नहीं है।',
  },
  'js-sort': {
    explicacion:
      'बिना फ़ंक्शन के sort() तत्वों की तुलना स्ट्रिंग की तरह करता है: "10" पहले आता है और "2" बाद में। संख्याओं के लिए: sort((a, b) => a - b)।',
  },
  'js-bloque': {
    explicacion:
      'let का स्कोप ब्लॉक तक सीमित होता है: कोष्ठकों (braces) के अंदर वाला x एक अलग वेरिएबल है। बाहर x का मान अब भी 5 ही रहता है।',
  },
  'js-filter': {
    explicacion:
      'filter एक नया ऐरे लौटाता है जिसमें वही तत्व होते हैं जो शर्त पूरी करते हैं। map सभी तत्वों को बदल देता, जबकि find केवल पहला तत्व लौटाता है।',
  },
  'js-undefined-prop': {
    explicacion:
      'usuario.direccion का मान undefined है, और undefined से .calle पढ़ने पर TypeError आता है। usuario.direccion?.calle इससे बचाता है।',
  },
  'js-multiplica-texto': {
    explicacion: '+ के उलट, * ऑपरेटर हमेशा मानों को संख्या में बदलता है: "5" * "2" का नतीजा 10 है।',
  },
  'js-typeof-nan': {
    explicacion:
      'NaN («Not a Number», यानी संख्या नहीं») अजीब बात है कि number प्रकार का ही एक मान है। इसे पहचानने के लिए Number.isNaN() इस्तेमाल करें।',
  },
  'js-var-timeout': {
    explicacion:
      'var हर चक्कर के लिए नया वेरिएबल नहीं बनाता: जब setTimeout चलते हैं तब तक लूप पूरा हो चुका होता है और i का मान 3 होता है। let के साथ 0 1 2 छपता।',
  },
  'js-microtarea': {
    explicacion:
      'पूरे हो चुके promise का then एक माइक्रोटास्क (microtask) की तरह चलता है, यानी मौजूदा कोड खत्म होने के बाद: पहले a और c, फिर b।',
  },
  'js-spread': {
    explicacion:
      'स्प्रेड सिंटैक्स (...) original की प्रॉपर्टी कॉपी करता है; उसके बाद लिखा गया edad उसे ओवरराइड कर देता है।',
  },
  'js-await': {
    explicacion:
      'async फ़ंक्शन एक promise लौटाता है: चौथी पंक्ति में await गायब है (const valor = await cargar();)। उसके बिना «[object Promise]1» छपता है।',
  },
  'py-len': {
    explicacion: 'len स्ट्रिंग के अक्षर गिनता है: h, o, l, a कुल 4 हैं।',
  },
  'py-division-entera': {
    explicacion:
      '// फ़्लोर डिवीज़न (floor division) है: 7 // 2 का मान 3 है। सामान्य भाग 7 / 2 का मान 3.5 होता।',
  },
  'py-repetir': {
    explicacion: 'किसी स्ट्रिंग को पूर्णांक (integer) से गुणा करने पर वह दोहराई जाती है: "ab" तीन बार।',
  },
  'py-append': {
    explicacion:
      'append सूची (list) के अंत में जोड़ता है। Python की सूचियों में push नहीं होता; add सेट (set) का है और insert को स्थान (position) भी चाहिए।',
  },
  'py-dos-puntos': {
    explicacion: 'if के अंत में कोलन (:) गायब है (दूसरी पंक्ति): if edad >= 18:',
  },
  'py-indice-negativo': {
    explicacion: 'ऋणात्मक इंडेक्स अंत से गिनते हैं: -1 आखिरी तत्व है।',
  },
  'py-bool-vacio': {
    explicacion:
      'Python में खाली स्ट्रिंग «falsy» (असत्य जैसी) मानी जाती है, ठीक 0, None, [] और {} की तरह।',
  },
  'py-potencia': {
    explicacion: '** घात (exponentiation) है। Python में ^ बिटवाइज़ XOR है, घात नहीं।',
  },
  'py-str-int': {
    explicacion:
      'स्ट्रिंग और पूर्णांक को जोड़ा नहीं जा सकता (चौथी पंक्ति में TypeError)। f"Total: {total}" या str(total) इस्तेमाल करें।',
  },
  'py-flotante': {
    explicacion:
      'ज़्यादातर भाषाओं की तरह यहाँ भी 0.1 + 0.2 का नतीजा 0.30000000000000004 है। दशमलव संख्याओं की तुलना के लिए math.isclose() इस्तेमाल करें।',
  },
  'py-comprension-if': {
    explicacion: 'विषम संख्याओं के लिए i % 2 का मान 1 (सत्य) होता है: 0 से 4 तक के लिए 1 और 3 बचते हैं।',
  },
  'py-sorted': {
    explicacion:
      'sorted() एक नई सूची लौटाता है और मूल सूची को नहीं छूता। numeros.sort() उसे बदल देता (और None लौटाता)।',
  },
  'py-defecto-mutable': {
    explicacion:
      'डिफ़ॉल्ट मान [] फ़ंक्शन परिभाषित होते समय केवल एक बार बनता है और सभी कॉल में साझा रहता है। lista=None रखें और सूची फ़ंक्शन के अंदर बनाएँ।',
  },
  'py-referencia': {
    explicacion:
      'b = a सूची की कॉपी नहीं बनाता: दोनों नाम एक ही सूची की ओर इशारा करते हैं। कॉपी करने के लिए a.copy() या list(a) इस्तेमाल करें।',
  },
  'py-items': {
    explicacion:
      'items() (कुंजी, मान) के जोड़े देता है, जो nombre और edad में खुल जाते हैं। entries Python में होता ही नहीं।',
  },
  'py-global': {
    explicacion:
      'फ़ंक्शन के अंदर contador को असाइन करने पर Python उसे लोकल मान लेता है, इसलिए तीसरी पंक्ति उसे मान मिलने से पहले पढ़ती है (UnboundLocalError)। इसके लिए global contador चाहिए।',
  },
  'php-strlen': {
    explicacion: 'strlen स्ट्रिंग की लंबाई लौटाता है: 4।',
  },
  'php-suma-texto': {
    explicacion:
      'PHP में + हमेशा जोड़ ही करता है: संख्या वाली स्ट्रिंग "5" बदलकर 5 हो जाती है। स्ट्रिंग जोड़ने के लिए बिंदु (.) इस्तेमाल होता है।',
  },
  'php-interpolacion': {
    explicacion:
      'दोहरे उद्धरण चिह्नों (double quotes) के अंदर PHP वेरिएबल की जगह उसका मान रख देता है। एकल उद्धरण चिह्नों के साथ «Hola $nombre» छपता।',
  },
  'php-count': {
    explicacion: 'count() ऐरे के तत्व गिनता है। strlen स्ट्रिंग के लिए है; length और size PHP के फ़ंक्शन नहीं हैं।',
  },
  'php-punto-y-coma': {
    explicacion:
      'दूसरी पंक्ति के अंत में सेमीकोलन (;) गायब है। PHP तीसरी पंक्ति («unexpected token echo») की शिकायत करता है, क्योंकि समस्या उसे वहीं पता चलती है।',
  },
  'php-division': {
    explicacion:
      '/ तब दशमलव संख्या (float) लौटाता है जब भाग पूरा न बँटे: 2.5। पूर्णांक भाग के लिए intdiv(10, 4) इस्तेमाल करें।',
  },
  'php-comparacion-8': {
    explicacion:
      'PHP 8 से, संख्या की तुलना गैर-संख्यात्मक स्ट्रिंग से करने पर दोनों की तुलना स्ट्रिंग की तरह होती है: "0" और "a" बराबर नहीं हैं। PHP 7 में नतीजा true आता था।',
  },
  'php-precedencia-punto': {
    explicacion:
      'PHP 8 से + और - की प्राथमिकता बिंदु से ज़्यादा है: पहले 3 + 2 निकलता है और फिर उसे जोड़ा जाता है। PHP 7 में यह टाइप एरर था।',
  },
  'php-array-filter': {
    explicacion:
      '=== मान और प्रकार दोनों की तुलना करता है: सम संख्याओं का शेषफल 0 होता है। अकेला = असाइनमेंट होता और यहाँ सिंटैक्स एरर देता।',
  },
  'php-argumentos': {
    explicacion:
      'doble() को एक आर्ग्यूमेंट चाहिए और पाँचवीं पंक्ति उसे बिना किसी आर्ग्यूमेंट के कॉल करती है: ArgumentCountError।',
  },
  'php-repeat': {
    explicacion:
      'str_repeat «ab» को दो बार दोहराता है और strtoupper «c» को बड़े अक्षर में बदलता है; बिंदु उन्हें जोड़ देता है।',
  },
  'php-referencia-foreach': {
    explicacion:
      'पहले foreach के बाद $v अब भी $a[2] का रेफ़रेंस रहता है। दूसरा foreach हर मान को $a[2] में लिखता है: 1, फिर 2, और फिर खुद वही मान (2)। रेफ़रेंस वाले foreach के बाद unset($v) करें।',
  },
  'php-intdiv': {
    explicacion:
      'intdiv(7, 2) का मान 3 है और % की प्राथमिकता बिंदु से ज़्यादा है: 7 % 3 का मान 1 है। नतीजा «3 1»।',
  },
  'php-null-coalescing': {
    explicacion: '?? बायाँ मान लौटाता है अगर वह मौजूद है और null नहीं है; वरना दायाँ मान।',
  },
  'php-promocion': {
    explicacion:
      'कंस्ट्रक्टर प्रॉपर्टी प्रमोशन (PHP 8) केवल विज़िबिलिटी लिखने से $x को घोषित और असाइन दोनों कर देता है: public int $x।',
  },
  'php-privada': {
    explicacion:
      'प्रॉपर्टी private है: क्लास के बाहर उसे पढ़ा नहीं जा सकता (छठी पंक्ति, «Cannot access private property»)। getNombre() मेथड जोड़ें या उसे public कर दें।',
  },
  'sql-count': {
    explicacion: 'COUNT(*) सभी पंक्तियाँ गिनता है, NULL वाली पंक्तियाँ भी: 4।',
  },
  'sql-where': {
    explicacion: 'WHERE केवल Cali वाली पंक्तियाँ रखता है: Luis की।',
  },
  'sql-count-distinct': {
    explicacion: 'DISTINCT दोहराए गए मान हटा देता है: Bogotá, Cali और Medellín मिलाकर 3 हैं।',
  },
  'sql-completa-where': {
    explicacion:
      'WHERE पंक्तियों को फ़िल्टर करता है। HAVING समूहों को फ़िल्टर करता है (GROUP BY के बाद); IF और WHEN यहाँ नहीं आते।',
  },
  'sql-order-by': {
    explicacion: 'BY गायब है: सही रूप ORDER BY nombre है (चौथी पंक्ति)।',
  },
  'sql-count-columna': {
    explicacion: 'COUNT(column) NULL को छोड़ देता है: Juan की उम्र नहीं है, इसलिए नतीजा 3 है।',
  },
  'sql-group-by': {
    explicacion:
      'GROUP BY हर शहर के लिए एक समूह बनाता है; Bogotá में 2 ग्राहक हैं और घटते क्रम में छाँटने पर वह सबसे पहले आता है।',
  },
  'sql-igual-null': {
    explicacion:
      'कोई भी चीज़ NULL के बराबर नहीं होती (NULL भी नहीं): तुलना का नतीजा अज्ञात होता है और कोई पंक्ति नहीं लौटती। सही रूप है WHERE edad IS NULL।',
  },
  'sql-avg': {
    explicacion:
      'AVG NULL को अनदेखा करता है: (30 + 25 + 41) / 3 = 32। कुछ इंजन इसे 32.0 के रूप में दिखाते हैं।',
  },
  'sql-having': {
    explicacion:
      'GROUP BY के बाद किसी एग्रीगेट (COUNT) के नतीजे से फ़िल्टर करने के लिए HAVING इस्तेमाल होता है।',
  },
  'sql-coalesce': {
    explicacion:
      'COALESCE पहला ऐसा मान लौटाता है जो NULL नहीं है: Juan की उम्र NULL है, इसलिए नतीजा 0 आता है।',
  },
  'sql-join-suma': {
    explicacion:
      'JOIN हर ऑर्डर को उसके ग्राहक से जोड़ता है; Ana के दो ऑर्डर हैं (100 + 50) और उसका योग सबसे बड़ा है।',
  },
  'sql-left-join': {
    explicacion:
      'LEFT JOIN सभी ग्राहकों को रखता है: Ana दो बार आती है (दो ऑर्डर) और Luis, Eva और Juan एक-एक बार: कुल 5 पंक्तियाँ।',
  },
  'sql-in-subconsulta': {
    explicacion:
      'सबक्वेरी कई पंक्तियाँ लौटाती है (1, 1, 3): इसलिए IN चाहिए। = के साथ ज़्यादातर इंजन एरर देते हैं, क्योंकि वे केवल एक मान की उम्मीद करते हैं।',
  },
  'sql-agregado-where': {
    explicacion:
      'एग्रीगेट फ़ंक्शन WHERE में इस्तेमाल नहीं किए जा सकते (तीसरी पंक्ति)। सबक्वेरी इस्तेमाल करें: WHERE edad > (SELECT AVG(edad) FROM clientes)।',
  },
  'sql-group-by-columna': {
    explicacion:
      'nombre न GROUP BY में है और न किसी एग्रीगेट फ़ंक्शन के अंदर (पहली पंक्ति): PostgreSQL और MySQL (ONLY_FULL_GROUP_BY के साथ, जो डिफ़ॉल्ट है) इसे अस्वीकार कर देते हैं। SQLite इसे चलने देता है, लेकिन वह जो नाम चुनता है वह मनमाना होता है।',
  },
  'git-init': {
    explicacion: 'git init खाली रिपॉज़िटरी के साथ .git फ़ोल्डर बनाता है।',
    pregunta: 'कौन-सा कमांड मौजूदा फ़ोल्डर में नई रिपॉज़िटरी बनाता है?',
  },
  'git-status': {
    explicacion: 'git status स्थिति का सार देता है: स्टेज न किए गए और स्टेज किए गए बदलाव, और नई फ़ाइलें।',
    pregunta: 'कौन-सा कमांड दिखाता है कि कौन-सी फ़ाइलें बदली हैं और कौन-सी commit के लिए स्टेज की गई हैं?',
  },
  'git-commit-m': {
    explicacion: '-m (या --message) एडिटर खोले बिना संदेश देता है।',
    pregunta: 'उसी पंक्ति में संदेश के साथ commit करें:',
  },
  'git-push': {
    explicacion:
      'git push आपके commit रिमोट पर भेजता है। pull और fetch इसका उल्टा करते हैं: वे डाउनलोड करते हैं।',
    pregunta: 'कौन-सा कमांड आपके commit रिमोट ब्रांच पर अपलोड करता है?',
  },
  'git-switch-c': {
    explicacion:
      'git switch -c ब्रांच बनाता है और उसी पर चला जाता है। checkout के साथ यह git checkout -b था।',
    pregunta: 'एक ही चरण में ब्रांच बनाएँ और उस पर चले जाएँ:',
  },
  'git-fetch': {
    explicacion: 'fetch केवल डाउनलोड करता है; pull यानी fetch + merge (या rebase)।',
    pregunta: 'कौन-सा कमांड रिमोट के बदलाव आपकी ब्रांच में मिलाए बिना डाउनलोड करता है?',
  },
  'git-restore': {
    explicacion:
      'git restore फ़ाइल फ़ाइल को स्टेज किए गए संस्करण या आखिरी commit पर लौटा देता है। reset --hard पूरा काम मिटा देता।',
    pregunta: 'app.js के स्टेज न किए गए बदलाव रद्द करें:',
  },
  'git-restore-staged': {
    explicacion: '--staged केवल फ़ाइल को स्टेज से हटाता है; बदलाव वर्किंग फ़ोल्डर में बने रहते हैं।',
    pregunta: 'app.js को बदलाव खोए बिना स्टेजिंग क्षेत्र से बाहर निकालें:',
  },
  'git-stash': {
    explicacion: 'git stash उन्हें एक तरफ़ रख देता है; git stash pop उन्हें वापस ले आता है।',
    pregunta: 'अधूरे बदलाव एक तरफ़ रखें ताकि ब्रांच बदली जा सके और बाद में उन्हें वापस पाया जा सके:',
  },
  'git-log-oneline': {
    explicacion: '--oneline हर commit की छोटी id और शीर्षक दिखाता है। -1 केवल आखिरी commit दिखाता।',
    pregunta: 'इतिहास को हर commit के लिए एक पंक्ति में देखें:',
  },
  'git-reset-soft': {
    explicacion:
      '--soft ब्रांच को एक commit पीछे ले जाता है और बदलाव स्टेज किए हुए रखता है। --hard उन्हें मिटा देता; revert एक और commit बना देता।',
    pregunta: 'आखिरी commit (जो अभी प्रकाशित नहीं हुआ) को पूर्ववत करें और उसके बदलाव स्टेज किए हुए रखें:',
  },
  'git-revert': {
    explicacion:
      'revert उल्टे बदलावों वाला एक नया commit बनाता है: साझा इतिहास जैसा है वैसा रहता है, इसलिए किसी का काम नहीं खोता।',
    pregunta: 'इतिहास को दोबारा लिखे बिना किसी पहले से प्रकाशित commit को पूर्ववत करें:',
  },
  'git-resuelto': {
    explicacion:
      'git add हल किया गया संस्करण स्टेज करता है; फिर git commit (या git merge --continue) merge को पूरा करता है।',
    pregunta: 'merge के दौरान टकराव वाली फ़ाइल को एडिट करने के बाद, उसे हल की गई कैसे चिह्नित किया जाता है?',
  },
  'git-amend': {
    explicacion:
      '--amend आखिरी commit को बदल देता है; जो commit पहले से साझा हो चुके हैं उन पर इसे इस्तेमाल न करें।',
    pregunta: 'आखिरी commit (जो अभी प्रकाशित नहीं हुआ) का संदेश बदलें:',
  },
  'git-cherry-pick': {
    explicacion: 'cherry-pick उस commit के बदलावों को आपकी ब्रांच पर एक नए commit के रूप में लागू करता है।',
    pregunta: 'किसी दूसरी ब्रांच से सिर्फ़ एक commit मौजूदा ब्रांच में लाएँ:',
  },
  'git-diff-staged': {
    explicacion:
      'सादा git diff वर्किंग फ़ोल्डर की तुलना स्टेज किए गए बदलावों से करता है; --staged (या --cached) स्टेज किए गए बदलावों की तुलना आखिरी commit से करता है।',
    pregunta: 'देखें कि स्टेज किए गए बदलावों और आखिरी commit के बीच क्या बदला:',
  },
};
