/**
 * Textos de la tarjeta SQL (P8) y de sus dos pestañas (dar formato y datos de prueba), en los 16
 * idiomas. `es` es la forma de referencia.
 */
const es = {
  tarjeta: {
    nombre: 'SQL',
    descripcion: 'Dar formato a una consulta y crear datos de prueba inventados.',
  },
  lista: {
    sql: {
      nombre: 'SQL: dar formato',
      descripcion: 'Ordenar una consulta SQL para que se lea bien.',
    },
    datosPrueba: {
      nombre: 'Datos de prueba',
      descripcion: 'Filas inventadas en JSON, CSV o INSERT para probar su aplicación.',
    },
  },
  pestanas: { sql: 'Dar formato', datosPrueba: 'Datos de prueba' },
  claves: {
    sql: 'consulta ordenar sangría embellecer',
    datosPrueba: 'falsos inventados generar ejemplo filas',
  },
  formato: {
    intro:
      'Pegue una consulta y se ordena: cada parte en su línea. Solo cambian los espacios y las mayúsculas: no se ejecuta ni se envía a ningún sitio.',
    entrada: 'Consulta SQL',
    marcador: 'Pegue aquí su SQL',
    salida: 'Con formato',
    sinResultado: 'El resultado aparecerá aquí',
    mayusculas: 'Palabras reservadas en mayúsculas',
    sangria: 'Sangría',
    espacios: (n: number) => `${n} espacios`,
    sentencias: (n: number) => `Sentencias: ${n}`,
    largo: 'La consulta es demasiado larga para darle formato aquí.',
    nota: 'No comprueba que la consulta sea correcta: solo la ordena.',
  },
  datos: {
    intro:
      'Arme una tabla de ejemplo y obtenga filas inventadas para sus pruebas. Nada sale de una persona real: los correos usan example.com.',
    columnas: 'Columnas',
    nombreColumna: 'Nombre de la columna',
    tipo: 'Tipo de dato',
    quitar: (nombre: string) => `Quitar la columna ${nombre}`,
    anadir: 'Añadir columna',
    maxColumnas: (n: number) => `Como mucho ${n} columnas.`,
    filas: 'Filas',
    filasAyuda: (max: number) => `De 1 a ${max}.`,
    formato: 'Formato',
    tabla: 'Nombre de la tabla',
    regenerar: 'Otros datos',
    salida: 'Datos',
    tipos: {
      id: 'Número de fila (1, 2, 3…)',
      nombre: 'Nombre',
      apellido: 'Apellido',
      correo: 'Correo',
      telefono: 'Teléfono',
      ciudad: 'Ciudad',
      empresa: 'Empresa',
      entero: 'Número entero',
      decimal: 'Número con decimales',
      booleano: 'Sí o no (true/false)',
      fecha: 'Fecha',
      fechaHora: 'Fecha y hora',
      uuid: 'UUID',
      frase: 'Texto corto',
    },
    errores: {
      sinColumnas: 'Añada al menos una columna.',
      nombreVacio: 'Hay una columna sin nombre.',
      nombre: (n: string) =>
        `«${n}» no sirve como nombre de columna. Use letras sin tilde, números y guion bajo, sin empezar por un número.`,
      repetido: (n: string) => `La columna «${n}» está repetida.`,
      tabla: 'Escriba el nombre de la tabla: letras sin tilde, números y guion bajo.',
    },
  },
};

export type TextosSql = typeof es;

const en: TextosSql = {
  tarjeta: {
    nombre: 'SQL',
    descripcion: 'Format a query and create made-up test data.',
  },
  lista: {
    sql: { nombre: 'SQL: format', descripcion: 'Tidy up an SQL query so it reads well.' },
    datosPrueba: {
      nombre: 'Test data',
      descripcion: 'Made-up rows as JSON, CSV or INSERT to test your application.',
    },
  },
  pestanas: { sql: 'Format', datosPrueba: 'Test data' },
  claves: {
    sql: 'query tidy indent beautify pretty',
    datosPrueba: 'fake mock generate sample rows',
  },
  formato: {
    intro:
      'Paste a query and it is tidied up: each part on its own line. Only spaces and capital letters change: it is not run or sent anywhere.',
    entrada: 'SQL query',
    marcador: 'Paste your SQL here',
    salida: 'Formatted',
    sinResultado: 'The result will appear here',
    mayusculas: 'Keywords in capital letters',
    sangria: 'Indent',
    espacios: (n) => `${n} spaces`,
    sentencias: (n) => `Statements: ${n}`,
    largo: 'The query is too long to format here.',
    nota: 'It does not check that the query is correct: it only tidies it up.',
  },
  datos: {
    intro:
      'Build a sample table and get made-up rows for your tests. Nothing comes from a real person: emails use example.com.',
    columnas: 'Columns',
    nombreColumna: 'Column name',
    tipo: 'Data type',
    quitar: (nombre) => `Remove column ${nombre}`,
    anadir: 'Add column',
    maxColumnas: (n) => `At most ${n} columns.`,
    filas: 'Rows',
    filasAyuda: (max) => `From 1 to ${max}.`,
    formato: 'Format',
    tabla: 'Table name',
    regenerar: 'Other data',
    salida: 'Data',
    tipos: {
      id: 'Row number (1, 2, 3…)',
      nombre: 'First name',
      apellido: 'Last name',
      correo: 'Email',
      telefono: 'Phone',
      ciudad: 'City',
      empresa: 'Company',
      entero: 'Whole number',
      decimal: 'Number with decimals',
      booleano: 'Yes or no (true/false)',
      fecha: 'Date',
      fechaHora: 'Date and time',
      uuid: 'UUID',
      frase: 'Short text',
    },
    errores: {
      sinColumnas: 'Add at least one column.',
      nombreVacio: 'There is a column without a name.',
      nombre: (n) =>
        `"${n}" will not work as a column name. Use unaccented letters, numbers and underscores, not starting with a number.`,
      repetido: (n) => `The column "${n}" is repeated.`,
      tabla: 'Type the table name: unaccented letters, numbers and underscores.',
    },
  },
};

const fr: TextosSql = {
  tarjeta: {
    nombre: 'SQL',
    descripcion: 'Mettre en forme une requête et créer des données de test inventées.',
  },
  lista: {
    sql: {
      nombre: 'SQL : mise en forme',
      descripcion: 'Ordonner une requête SQL pour qu’elle se lise bien.',
    },
    datosPrueba: {
      nombre: 'Données de test',
      descripcion: 'Des lignes inventées en JSON, CSV ou INSERT pour tester votre application.',
    },
  },
  pestanas: { sql: 'Mise en forme', datosPrueba: 'Données de test' },
  claves: {
    sql: 'requête ordonner indentation embellir',
    datosPrueba: 'fausses fictives générer exemple lignes',
  },
  formato: {
    intro:
      'Collez une requête et elle est ordonnée : chaque partie sur sa ligne. Seuls les espaces et les majuscules changent : elle n’est ni exécutée ni envoyée où que ce soit.',
    entrada: 'Requête SQL',
    marcador: 'Collez votre SQL ici',
    salida: 'Mise en forme',
    sinResultado: 'Le résultat apparaîtra ici',
    mayusculas: 'Mots réservés en majuscules',
    sangria: 'Indentation',
    espacios: (n) => `${n} espaces`,
    sentencias: (n) => `Instructions : ${n}`,
    largo: 'La requête est trop longue pour être mise en forme ici.',
    nota: 'Elle ne vérifie pas que la requête est correcte : elle l’ordonne seulement.',
  },
  datos: {
    intro:
      'Composez une table d’exemple et obtenez des lignes inventées pour vos tests. Rien ne vient d’une personne réelle : les adresses utilisent example.com.',
    columnas: 'Colonnes',
    nombreColumna: 'Nom de la colonne',
    tipo: 'Type de donnée',
    quitar: (nombre) => `Retirer la colonne ${nombre}`,
    anadir: 'Ajouter une colonne',
    maxColumnas: (n) => `${n} colonnes au maximum.`,
    filas: 'Lignes',
    filasAyuda: (max) => `De 1 à ${max}.`,
    formato: 'Format',
    tabla: 'Nom de la table',
    regenerar: 'Autres données',
    salida: 'Données',
    tipos: {
      id: 'Numéro de ligne (1, 2, 3…)',
      nombre: 'Prénom',
      apellido: 'Nom',
      correo: 'E-mail',
      telefono: 'Téléphone',
      ciudad: 'Ville',
      empresa: 'Entreprise',
      entero: 'Nombre entier',
      decimal: 'Nombre à décimales',
      booleano: 'Oui ou non (true/false)',
      fecha: 'Date',
      fechaHora: 'Date et heure',
      uuid: 'UUID',
      frase: 'Texte court',
    },
    errores: {
      sinColumnas: 'Ajoutez au moins une colonne.',
      nombreVacio: 'Une colonne n’a pas de nom.',
      nombre: (n) =>
        `« ${n} » ne convient pas comme nom de colonne. Utilisez des lettres sans accent, des chiffres et le tiret bas, sans commencer par un chiffre.`,
      repetido: (n) => `La colonne « ${n} » est en double.`,
      tabla: 'Saisissez le nom de la table : lettres sans accent, chiffres et tiret bas.',
    },
  },
};

const pt: TextosSql = {
  tarjeta: {
    nombre: 'SQL',
    descripcion: 'Formatar uma consulta e criar dados de teste inventados.',
  },
  lista: {
    sql: {
      nombre: 'SQL: formatar',
      descripcion: 'Organizar uma consulta SQL para que fique fácil de ler.',
    },
    datosPrueba: {
      nombre: 'Dados de teste',
      descripcion: 'Linhas inventadas em JSON, CSV ou INSERT para testar a sua aplicação.',
    },
  },
  pestanas: { sql: 'Formatar', datosPrueba: 'Dados de teste' },
  claves: {
    sql: 'consulta organizar recuo embelezar',
    datosPrueba: 'falsos fictícios gerar exemplo linhas',
  },
  formato: {
    intro:
      'Cole uma consulta e ela é organizada: cada parte em sua linha. Só mudam os espaços e as maiúsculas: ela não é executada nem enviada a lugar nenhum.',
    entrada: 'Consulta SQL',
    marcador: 'Cole aqui o seu SQL',
    salida: 'Formatada',
    sinResultado: 'O resultado aparecerá aqui',
    mayusculas: 'Palavras reservadas em maiúsculas',
    sangria: 'Recuo',
    espacios: (n) => `${n} espaços`,
    sentencias: (n) => `Instruções: ${n}`,
    largo: 'A consulta é longa demais para ser formatada aqui.',
    nota: 'Não confere se a consulta está correta: apenas a organiza.',
  },
  datos: {
    intro:
      'Monte uma tabela de exemplo e obtenha linhas inventadas para os seus testes. Nada vem de uma pessoa real: os e-mails usam example.com.',
    columnas: 'Colunas',
    nombreColumna: 'Nome da coluna',
    tipo: 'Tipo de dado',
    quitar: (nombre) => `Remover a coluna ${nombre}`,
    anadir: 'Adicionar coluna',
    maxColumnas: (n) => `No máximo ${n} colunas.`,
    filas: 'Linhas',
    filasAyuda: (max) => `De 1 a ${max}.`,
    formato: 'Formato',
    tabla: 'Nome da tabela',
    regenerar: 'Outros dados',
    salida: 'Dados',
    tipos: {
      id: 'Número da linha (1, 2, 3…)',
      nombre: 'Nome',
      apellido: 'Sobrenome',
      correo: 'E-mail',
      telefono: 'Telefone',
      ciudad: 'Cidade',
      empresa: 'Empresa',
      entero: 'Número inteiro',
      decimal: 'Número com decimais',
      booleano: 'Sim ou não (true/false)',
      fecha: 'Data',
      fechaHora: 'Data e hora',
      uuid: 'UUID',
      frase: 'Texto curto',
    },
    errores: {
      sinColumnas: 'Adicione pelo menos uma coluna.',
      nombreVacio: 'Há uma coluna sem nome.',
      nombre: (n) =>
        `"${n}" não serve como nome de coluna. Use letras sem acento, números e sublinhado, sem começar por um número.`,
      repetido: (n) => `A coluna "${n}" está repetida.`,
      tabla: 'Escreva o nome da tabela: letras sem acento, números e sublinhado.',
    },
  },
};

const de: TextosSql = {
  tarjeta: {
    nombre: 'SQL',
    descripcion: 'Eine Abfrage formatieren und erfundene Testdaten erzeugen.',
  },
  lista: {
    sql: {
      nombre: 'SQL: formatieren',
      descripcion: 'Eine SQL-Abfrage ordnen, damit sie gut lesbar ist.',
    },
    datosPrueba: {
      nombre: 'Testdaten',
      descripcion: 'Erfundene Zeilen als JSON, CSV oder INSERT zum Testen Ihrer Anwendung.',
    },
  },
  pestanas: { sql: 'Formatieren', datosPrueba: 'Testdaten' },
  claves: {
    sql: 'abfrage ordnen einrückung verschönern',
    datosPrueba: 'falsche erfundene erzeugen beispiel zeilen',
  },
  formato: {
    intro:
      'Fügen Sie eine Abfrage ein, und sie wird geordnet: jeder Teil in seiner Zeile. Nur Leerzeichen und Großschreibung ändern sich: Sie wird weder ausgeführt noch irgendwohin gesendet.',
    entrada: 'SQL-Abfrage',
    marcador: 'Fügen Sie Ihr SQL hier ein',
    salida: 'Formatiert',
    sinResultado: 'Das Ergebnis erscheint hier',
    mayusculas: 'Schlüsselwörter in Großbuchstaben',
    sangria: 'Einrückung',
    espacios: (n) => `${n} Leerzeichen`,
    sentencias: (n) => `Anweisungen: ${n}`,
    largo: 'Die Abfrage ist zu lang, um sie hier zu formatieren.',
    nota: 'Es wird nicht geprüft, ob die Abfrage richtig ist: Sie wird nur geordnet.',
  },
  datos: {
    intro:
      'Stellen Sie eine Beispieltabelle zusammen und erhalten Sie erfundene Zeilen für Ihre Tests. Nichts stammt von einer echten Person: Die E-Mail-Adressen verwenden example.com.',
    columnas: 'Spalten',
    nombreColumna: 'Spaltenname',
    tipo: 'Datentyp',
    quitar: (nombre) => `Spalte ${nombre} entfernen`,
    anadir: 'Spalte hinzufügen',
    maxColumnas: (n) => `Höchstens ${n} Spalten.`,
    filas: 'Zeilen',
    filasAyuda: (max) => `Von 1 bis ${max}.`,
    formato: 'Format',
    tabla: 'Tabellenname',
    regenerar: 'Andere Daten',
    salida: 'Daten',
    tipos: {
      id: 'Zeilennummer (1, 2, 3…)',
      nombre: 'Vorname',
      apellido: 'Nachname',
      correo: 'E-Mail',
      telefono: 'Telefon',
      ciudad: 'Stadt',
      empresa: 'Firma',
      entero: 'Ganze Zahl',
      decimal: 'Zahl mit Nachkommastellen',
      booleano: 'Ja oder nein (true/false)',
      fecha: 'Datum',
      fechaHora: 'Datum und Uhrzeit',
      uuid: 'UUID',
      frase: 'Kurzer Text',
    },
    errores: {
      sinColumnas: 'Fügen Sie mindestens eine Spalte hinzu.',
      nombreVacio: 'Eine Spalte hat keinen Namen.',
      nombre: (n) =>
        `„${n}“ eignet sich nicht als Spaltenname. Verwenden Sie Buchstaben ohne Umlaute, Ziffern und Unterstriche, nicht mit einer Ziffer beginnend.`,
      repetido: (n) => `Die Spalte „${n}“ kommt doppelt vor.`,
      tabla: 'Geben Sie den Tabellennamen ein: Buchstaben ohne Umlaute, Ziffern und Unterstriche.',
    },
  },
};

const hi: TextosSql = {
  tarjeta: {
    nombre: 'SQL',
    descripcion: 'क्वेरी को फ़ॉर्मैट करें और बनावटी परीक्षण डेटा बनाएँ।',
  },
  lista: {
    sql: {
      nombre: 'SQL: फ़ॉर्मैट करें',
      descripcion: 'SQL क्वेरी को व्यवस्थित करें ताकि वह आसानी से पढ़ी जा सके।',
    },
    datosPrueba: {
      nombre: 'परीक्षण डेटा',
      descripcion: 'अपना ऐप्लिकेशन परखने के लिए JSON, CSV या INSERT में बनावटी पंक्तियाँ।',
    },
  },
  pestanas: { sql: 'फ़ॉर्मैट', datosPrueba: 'परीक्षण डेटा' },
  claves: {
    sql: 'क्वेरी व्यवस्थित इंडेंट सुंदर',
    datosPrueba: 'नकली बनावटी बनाएँ उदाहरण पंक्तियाँ',
  },
  formato: {
    intro:
      'क्वेरी चिपकाएँ और वह व्यवस्थित हो जाती है: हर हिस्सा अपनी पंक्ति में। सिर्फ़ स्पेस और बड़े अक्षर बदलते हैं: इसे न चलाया जाता है, न कहीं भेजा जाता है।',
    entrada: 'SQL क्वेरी',
    marcador: 'अपना SQL यहाँ चिपकाएँ',
    salida: 'फ़ॉर्मैट किया हुआ',
    sinResultado: 'नतीजा यहाँ दिखेगा',
    mayusculas: 'आरक्षित शब्द बड़े अक्षरों में',
    sangria: 'इंडेंट',
    espacios: (n) => `${n} स्पेस`,
    sentencias: (n) => `कथन: ${n}`,
    largo: 'क्वेरी इतनी लंबी है कि उसे यहाँ फ़ॉर्मैट नहीं किया जा सकता।',
    nota: 'यह नहीं जाँचता कि क्वेरी सही है या नहीं: सिर्फ़ उसे व्यवस्थित करता है।',
  },
  datos: {
    intro:
      'एक उदाहरण तालिका बनाएँ और अपने परीक्षणों के लिए बनावटी पंक्तियाँ पाएँ। कुछ भी किसी असली व्यक्ति का नहीं है: ईमेल example.com इस्तेमाल करते हैं।',
    columnas: 'कॉलम',
    nombreColumna: 'कॉलम का नाम',
    tipo: 'डेटा का प्रकार',
    quitar: (nombre) => `कॉलम ${nombre} हटाएँ`,
    anadir: 'कॉलम जोड़ें',
    maxColumnas: (n) => `ज़्यादा से ज़्यादा ${n} कॉलम।`,
    filas: 'पंक्तियाँ',
    filasAyuda: (max) => `1 से ${max} तक।`,
    formato: 'फ़ॉर्मैट',
    tabla: 'तालिका का नाम',
    regenerar: 'दूसरा डेटा',
    salida: 'डेटा',
    tipos: {
      id: 'पंक्ति संख्या (1, 2, 3…)',
      nombre: 'नाम',
      apellido: 'उपनाम',
      correo: 'ईमेल',
      telefono: 'फ़ोन',
      ciudad: 'शहर',
      empresa: 'कंपनी',
      entero: 'पूर्ण संख्या',
      decimal: 'दशमलव वाली संख्या',
      booleano: 'हाँ या नहीं (true/false)',
      fecha: 'तारीख़',
      fechaHora: 'तारीख़ और समय',
      uuid: 'UUID',
      frase: 'छोटा पाठ',
    },
    errores: {
      sinColumnas: 'कम से कम एक कॉलम जोड़ें।',
      nombreVacio: 'एक कॉलम का नाम नहीं है।',
      nombre: (n) =>
        `"${n}" कॉलम के नाम के रूप में नहीं चलेगा। अंग्रेज़ी अक्षर, अंक और अंडरस्कोर इस्तेमाल करें, और अंक से शुरू न करें।`,
      repetido: (n) => `कॉलम "${n}" दोहराया गया है।`,
      tabla: 'तालिका का नाम लिखें: अंग्रेज़ी अक्षर, अंक और अंडरस्कोर।',
    },
  },
};

const id: TextosSql = {
  tarjeta: {
    nombre: 'SQL',
    descripcion: 'Merapikan kueri dan membuat data uji rekaan.',
  },
  lista: {
    sql: {
      nombre: 'SQL: rapikan',
      descripcion: 'Menata kueri SQL agar enak dibaca.',
    },
    datosPrueba: {
      nombre: 'Data uji',
      descripcion: 'Baris rekaan dalam JSON, CSV, atau INSERT untuk menguji aplikasi Anda.',
    },
  },
  pestanas: { sql: 'Rapikan', datosPrueba: 'Data uji' },
  claves: {
    sql: 'kueri menata indentasi percantik',
    datosPrueba: 'palsu rekaan buat contoh baris',
  },
  formato: {
    intro:
      'Tempel kueri dan kueri itu ditata: setiap bagian di barisnya sendiri. Hanya spasi dan huruf besar yang berubah: kueri tidak dijalankan dan tidak dikirim ke mana pun.',
    entrada: 'Kueri SQL',
    marcador: 'Tempel SQL Anda di sini',
    salida: 'Sudah dirapikan',
    sinResultado: 'Hasilnya akan muncul di sini',
    mayusculas: 'Kata kunci dengan huruf besar',
    sangria: 'Indentasi',
    espacios: (n) => `${n} spasi`,
    sentencias: (n) => `Pernyataan: ${n}`,
    largo: 'Kueri terlalu panjang untuk dirapikan di sini.',
    nota: 'Alat ini tidak memeriksa apakah kuerinya benar: hanya menatanya.',
  },
  datos: {
    intro:
      'Susun tabel contoh dan dapatkan baris rekaan untuk pengujian Anda. Tidak ada yang berasal dari orang sungguhan: alamat email memakai example.com.',
    columnas: 'Kolom',
    nombreColumna: 'Nama kolom',
    tipo: 'Jenis data',
    quitar: (nombre) => `Hapus kolom ${nombre}`,
    anadir: 'Tambah kolom',
    maxColumnas: (n) => `Paling banyak ${n} kolom.`,
    filas: 'Baris',
    filasAyuda: (max) => `Dari 1 sampai ${max}.`,
    formato: 'Format',
    tabla: 'Nama tabel',
    regenerar: 'Data lain',
    salida: 'Data',
    tipos: {
      id: 'Nomor baris (1, 2, 3…)',
      nombre: 'Nama depan',
      apellido: 'Nama belakang',
      correo: 'Email',
      telefono: 'Telepon',
      ciudad: 'Kota',
      empresa: 'Perusahaan',
      entero: 'Bilangan bulat',
      decimal: 'Bilangan desimal',
      booleano: 'Ya atau tidak (true/false)',
      fecha: 'Tanggal',
      fechaHora: 'Tanggal dan waktu',
      uuid: 'UUID',
      frase: 'Teks pendek',
    },
    errores: {
      sinColumnas: 'Tambahkan setidaknya satu kolom.',
      nombreVacio: 'Ada kolom tanpa nama.',
      nombre: (n) =>
        `"${n}" tidak dapat dipakai sebagai nama kolom. Gunakan huruf tanpa aksen, angka, dan garis bawah, tanpa diawali angka.`,
      repetido: (n) => `Kolom "${n}" berulang.`,
      tabla: 'Tulis nama tabel: huruf tanpa aksen, angka, dan garis bawah.',
    },
  },
};

const it: TextosSql = {
  tarjeta: {
    nombre: 'SQL',
    descripcion: 'Formattare una query e creare dati di prova inventati.',
  },
  lista: {
    sql: {
      nombre: 'SQL: formattare',
      descripcion: 'Ordinare una query SQL perché si legga bene.',
    },
    datosPrueba: {
      nombre: 'Dati di prova',
      descripcion: 'Righe inventate in JSON, CSV o INSERT per provare la sua applicazione.',
    },
  },
  pestanas: { sql: 'Formattare', datosPrueba: 'Dati di prova' },
  claves: {
    sql: 'query ordinare rientro abbellire',
    datosPrueba: 'falsi fittizi generare esempio righe',
  },
  formato: {
    intro:
      'Incolli una query e viene ordinata: ogni parte sulla sua riga. Cambiano solo gli spazi e le maiuscole: non viene eseguita né inviata da nessuna parte.',
    entrada: 'Query SQL',
    marcador: 'Incolli qui il suo SQL',
    salida: 'Formattata',
    sinResultado: 'Il risultato apparirà qui',
    mayusculas: 'Parole riservate in maiuscolo',
    sangria: 'Rientro',
    espacios: (n) => `${n} spazi`,
    sentencias: (n) => `Istruzioni: ${n}`,
    largo: 'La query è troppo lunga per essere formattata qui.',
    nota: 'Non controlla che la query sia corretta: la ordina soltanto.',
  },
  datos: {
    intro:
      'Componga una tabella di esempio e ottenga righe inventate per le sue prove. Niente viene da una persona reale: le e-mail usano example.com.',
    columnas: 'Colonne',
    nombreColumna: 'Nome della colonna',
    tipo: 'Tipo di dato',
    quitar: (nombre) => `Rimuovi la colonna ${nombre}`,
    anadir: 'Aggiungi colonna',
    maxColumnas: (n) => `Al massimo ${n} colonne.`,
    filas: 'Righe',
    filasAyuda: (max) => `Da 1 a ${max}.`,
    formato: 'Formato',
    tabla: 'Nome della tabella',
    regenerar: 'Altri dati',
    salida: 'Dati',
    tipos: {
      id: 'Numero di riga (1, 2, 3…)',
      nombre: 'Nome',
      apellido: 'Cognome',
      correo: 'E-mail',
      telefono: 'Telefono',
      ciudad: 'Città',
      empresa: 'Azienda',
      entero: 'Numero intero',
      decimal: 'Numero con decimali',
      booleano: 'Sì o no (true/false)',
      fecha: 'Data',
      fechaHora: 'Data e ora',
      uuid: 'UUID',
      frase: 'Testo breve',
    },
    errores: {
      sinColumnas: 'Aggiunga almeno una colonna.',
      nombreVacio: 'C’è una colonna senza nome.',
      nombre: (n) =>
        `«${n}» non va bene come nome di colonna. Usi lettere senza accento, numeri e trattino basso, senza iniziare con un numero.`,
      repetido: (n) => `La colonna «${n}» è ripetuta.`,
      tabla: 'Scriva il nome della tabella: lettere senza accento, numeri e trattino basso.',
    },
  },
};

const ja: TextosSql = {
  tarjeta: {
    nombre: 'SQL',
    descripcion: 'クエリを整形し、架空のテストデータを作成します。',
  },
  lista: {
    sql: { nombre: 'SQL: 整形', descripcion: 'SQL クエリを読みやすく整えます。' },
    datosPrueba: {
      nombre: 'テストデータ',
      descripcion: 'アプリのテスト用に、架空の行を JSON、CSV、INSERT で作成します。',
    },
  },
  pestanas: { sql: '整形', datosPrueba: 'テストデータ' },
  claves: {
    sql: 'クエリ 整える インデント きれい',
    datosPrueba: 'ダミー 架空 生成 サンプル 行',
  },
  formato: {
    intro:
      'クエリを貼り付けると、各部分が 1 行ずつに整えられます。変わるのは空白と大文字だけです。実行されることも、どこかへ送信されることもありません。',
    entrada: 'SQL クエリ',
    marcador: 'ここに SQL を貼り付けてください',
    salida: '整形結果',
    sinResultado: '結果はここに表示されます',
    mayusculas: '予約語を大文字にする',
    sangria: 'インデント',
    espacios: (n) => `スペース ${n} 個`,
    sentencias: (n) => `文の数: ${n}`,
    largo: 'クエリが長すぎるため、ここでは整形できません。',
    nota: 'クエリが正しいかどうかは確認しません。整えるだけです。',
  },
  datos: {
    intro:
      'サンプルのテーブルを組み立てて、テスト用の架空の行を作成します。実在の人物のデータは一切ありません。メールアドレスは example.com を使います。',
    columnas: '列',
    nombreColumna: '列の名前',
    tipo: 'データの種類',
    quitar: (nombre) => `列 ${nombre} を削除`,
    anadir: '列を追加',
    maxColumnas: (n) => `列は最大 ${n} 個です。`,
    filas: '行数',
    filasAyuda: (max) => `1 から ${max} まで。`,
    formato: '形式',
    tabla: 'テーブル名',
    regenerar: '別のデータ',
    salida: 'データ',
    tipos: {
      id: '行番号（1、2、3…）',
      nombre: '名',
      apellido: '姓',
      correo: 'メール',
      telefono: '電話番号',
      ciudad: '都市',
      empresa: '会社',
      entero: '整数',
      decimal: '小数',
      booleano: 'はい／いいえ（true/false）',
      fecha: '日付',
      fechaHora: '日付と時刻',
      uuid: 'UUID',
      frase: '短い文',
    },
    errores: {
      sinColumnas: '列を 1 つ以上追加してください。',
      nombreVacio: '名前のない列があります。',
      nombre: (n) =>
        `「${n}」は列の名前に使えません。半角英字、数字、アンダースコアを使い、数字で始めないでください。`,
      repetido: (n) => `列「${n}」が重複しています。`,
      tabla: 'テーブル名を入力してください。半角英字、数字、アンダースコアが使えます。',
    },
  },
};

const ko: TextosSql = {
  tarjeta: {
    nombre: 'SQL',
    descripcion: '쿼리를 정리하고 가상의 테스트 데이터를 만듭니다.',
  },
  lista: {
    sql: { nombre: 'SQL: 정리', descripcion: 'SQL 쿼리를 읽기 좋게 정리합니다.' },
    datosPrueba: {
      nombre: '테스트 데이터',
      descripcion: '앱을 테스트할 가상의 행을 JSON, CSV, INSERT로 만듭니다.',
    },
  },
  pestanas: { sql: '정리', datosPrueba: '테스트 데이터' },
  claves: {
    sql: '쿼리 정렬 들여쓰기 보기좋게',
    datosPrueba: '가짜 가상 생성 예시 행',
  },
  formato: {
    intro:
      '쿼리를 붙여 넣으면 부분마다 한 줄씩 정리됩니다. 바뀌는 것은 공백과 대문자뿐입니다. 실행하지 않으며 어디에도 보내지 않습니다.',
    entrada: 'SQL 쿼리',
    marcador: '여기에 SQL을 붙여 넣으세요',
    salida: '정리 결과',
    sinResultado: '결과가 여기에 표시됩니다',
    mayusculas: '예약어를 대문자로',
    sangria: '들여쓰기',
    espacios: (n) => `공백 ${n}칸`,
    sentencias: (n) => `문장 수: ${n}`,
    largo: '쿼리가 너무 길어 여기서는 정리할 수 없습니다.',
    nota: '쿼리가 올바른지는 확인하지 않습니다. 정리만 합니다.',
  },
  datos: {
    intro:
      '예시 테이블을 구성하고 테스트에 쓸 가상의 행을 만듭니다. 실제 사람의 정보는 없습니다. 이메일은 example.com을 사용합니다.',
    columnas: '열',
    nombreColumna: '열 이름',
    tipo: '데이터 종류',
    quitar: (nombre) => `${nombre} 열 삭제`,
    anadir: '열 추가',
    maxColumnas: (n) => `열은 최대 ${n}개입니다.`,
    filas: '행 수',
    filasAyuda: (max) => `1부터 ${max}까지.`,
    formato: '형식',
    tabla: '테이블 이름',
    regenerar: '다른 데이터',
    salida: '데이터',
    tipos: {
      id: '행 번호(1, 2, 3…)',
      nombre: '이름',
      apellido: '성',
      correo: '이메일',
      telefono: '전화번호',
      ciudad: '도시',
      empresa: '회사',
      entero: '정수',
      decimal: '소수',
      booleano: '예 또는 아니요(true/false)',
      fecha: '날짜',
      fechaHora: '날짜와 시간',
      uuid: 'UUID',
      frase: '짧은 글',
    },
    errores: {
      sinColumnas: '열을 하나 이상 추가하세요.',
      nombreVacio: '이름이 없는 열이 있습니다.',
      nombre: (n) =>
        `"${n}"은(는) 열 이름으로 쓸 수 없습니다. 영문자, 숫자, 밑줄을 쓰고 숫자로 시작하지 마세요.`,
      repetido: (n) => `"${n}" 열이 중복되었습니다.`,
      tabla: '테이블 이름을 입력하세요. 영문자, 숫자, 밑줄을 쓸 수 있습니다.',
    },
  },
};

const nl: TextosSql = {
  tarjeta: {
    nombre: 'SQL',
    descripcion: 'Een query opmaken en verzonnen testgegevens maken.',
  },
  lista: {
    sql: {
      nombre: 'SQL: opmaken',
      descripcion: 'Een SQL-query ordenen zodat hij goed leesbaar is.',
    },
    datosPrueba: {
      nombre: 'Testgegevens',
      descripcion: 'Verzonnen rijen als JSON, CSV of INSERT om uw toepassing te testen.',
    },
  },
  pestanas: { sql: 'Opmaken', datosPrueba: 'Testgegevens' },
  claves: {
    sql: 'query ordenen inspringen verfraaien',
    datosPrueba: 'nep verzonnen genereren voorbeeld rijen',
  },
  formato: {
    intro:
      'Plak een query en hij wordt geordend: elk deel op zijn eigen regel. Alleen spaties en hoofdletters veranderen: hij wordt niet uitgevoerd en nergens naartoe gestuurd.',
    entrada: 'SQL-query',
    marcador: 'Plak hier uw SQL',
    salida: 'Opgemaakt',
    sinResultado: 'Het resultaat verschijnt hier',
    mayusculas: 'Sleutelwoorden in hoofdletters',
    sangria: 'Inspringing',
    espacios: (n) => `${n} spaties`,
    sentencias: (n) => `Instructies: ${n}`,
    largo: 'De query is te lang om hier op te maken.',
    nota: 'Er wordt niet gecontroleerd of de query klopt: hij wordt alleen geordend.',
  },
  datos: {
    intro:
      'Stel een voorbeeldtabel samen en krijg verzonnen rijen voor uw tests. Niets komt van een echte persoon: de e-mailadressen gebruiken example.com.',
    columnas: 'Kolommen',
    nombreColumna: 'Kolomnaam',
    tipo: 'Gegevenstype',
    quitar: (nombre) => `Kolom ${nombre} verwijderen`,
    anadir: 'Kolom toevoegen',
    maxColumnas: (n) => `Hooguit ${n} kolommen.`,
    filas: 'Rijen',
    filasAyuda: (max) => `Van 1 tot ${max}.`,
    formato: 'Indeling',
    tabla: 'Tabelnaam',
    regenerar: 'Andere gegevens',
    salida: 'Gegevens',
    tipos: {
      id: 'Rijnummer (1, 2, 3…)',
      nombre: 'Voornaam',
      apellido: 'Achternaam',
      correo: 'E-mail',
      telefono: 'Telefoon',
      ciudad: 'Stad',
      empresa: 'Bedrijf',
      entero: 'Geheel getal',
      decimal: 'Getal met decimalen',
      booleano: 'Ja of nee (true/false)',
      fecha: 'Datum',
      fechaHora: 'Datum en tijd',
      uuid: 'UUID',
      frase: 'Korte tekst',
    },
    errores: {
      sinColumnas: 'Voeg minstens één kolom toe.',
      nombreVacio: 'Er is een kolom zonder naam.',
      nombre: (n) =>
        `"${n}" kan niet als kolomnaam. Gebruik letters zonder accent, cijfers en onderstrepingstekens, niet beginnend met een cijfer.`,
      repetido: (n) => `De kolom "${n}" komt dubbel voor.`,
      tabla: 'Typ de tabelnaam: letters zonder accent, cijfers en onderstrepingstekens.',
    },
  },
};

const pl: TextosSql = {
  tarjeta: {
    nombre: 'SQL',
    descripcion: 'Sformatuj zapytanie i utwórz zmyślone dane testowe.',
  },
  lista: {
    sql: {
      nombre: 'SQL: formatowanie',
      descripcion: 'Uporządkuj zapytanie SQL, żeby dobrze się czytało.',
    },
    datosPrueba: {
      nombre: 'Dane testowe',
      descripcion: 'Zmyślone wiersze w JSON, CSV lub INSERT do testowania aplikacji.',
    },
  },
  pestanas: { sql: 'Formatowanie', datosPrueba: 'Dane testowe' },
  claves: {
    sql: 'zapytanie uporządkuj wcięcia upiększ',
    datosPrueba: 'fałszywe zmyślone generuj przykład wiersze',
  },
  formato: {
    intro:
      'Wklej zapytanie, a zostanie uporządkowane: każda część w osobnym wierszu. Zmieniają się tylko spacje i wielkie litery: zapytanie nie jest wykonywane ani nigdzie wysyłane.',
    entrada: 'Zapytanie SQL',
    marcador: 'Wklej tutaj swój SQL',
    salida: 'Po sformatowaniu',
    sinResultado: 'Wynik pojawi się tutaj',
    mayusculas: 'Słowa kluczowe wielkimi literami',
    sangria: 'Wcięcie',
    espacios: (n) => `Spacje: ${n}`,
    sentencias: (n) => `Instrukcje: ${n}`,
    largo: 'Zapytanie jest za długie, żeby je tutaj sformatować.',
    nota: 'Narzędzie nie sprawdza, czy zapytanie jest poprawne: tylko je porządkuje.',
  },
  datos: {
    intro:
      'Ułóż przykładową tabelę i otrzymaj zmyślone wiersze do testów. Nic nie pochodzi od prawdziwej osoby: adresy e-mail używają example.com.',
    columnas: 'Kolumny',
    nombreColumna: 'Nazwa kolumny',
    tipo: 'Typ danych',
    quitar: (nombre) => `Usuń kolumnę ${nombre}`,
    anadir: 'Dodaj kolumnę',
    maxColumnas: (n) => `Najwyżej kolumn: ${n}.`,
    filas: 'Wiersze',
    filasAyuda: (max) => `Od 1 do ${max}.`,
    formato: 'Format',
    tabla: 'Nazwa tabeli',
    regenerar: 'Inne dane',
    salida: 'Dane',
    tipos: {
      id: 'Numer wiersza (1, 2, 3…)',
      nombre: 'Imię',
      apellido: 'Nazwisko',
      correo: 'E-mail',
      telefono: 'Telefon',
      ciudad: 'Miasto',
      empresa: 'Firma',
      entero: 'Liczba całkowita',
      decimal: 'Liczba z ułamkiem',
      booleano: 'Tak lub nie (true/false)',
      fecha: 'Data',
      fechaHora: 'Data i godzina',
      uuid: 'UUID',
      frase: 'Krótki tekst',
    },
    errores: {
      sinColumnas: 'Dodaj co najmniej jedną kolumnę.',
      nombreVacio: 'Jedna z kolumn nie ma nazwy.',
      nombre: (n) =>
        `„${n}” nie nadaje się na nazwę kolumny. Użyj liter bez znaków diakrytycznych, cyfr i podkreślenia, nie zaczynając od cyfry.`,
      repetido: (n) => `Kolumna „${n}” się powtarza.`,
      tabla: 'Wpisz nazwę tabeli: litery bez znaków diakrytycznych, cyfry i podkreślenie.',
    },
  },
};

const ru: TextosSql = {
  tarjeta: {
    nombre: 'SQL',
    descripcion: 'Отформатировать запрос и создать выдуманные тестовые данные.',
  },
  lista: {
    sql: {
      nombre: 'SQL: форматирование',
      descripcion: 'Упорядочить запрос SQL, чтобы его было удобно читать.',
    },
    datosPrueba: {
      nombre: 'Тестовые данные',
      descripcion: 'Выдуманные строки в JSON, CSV или INSERT для проверки вашего приложения.',
    },
  },
  pestanas: { sql: 'Форматирование', datosPrueba: 'Тестовые данные' },
  claves: {
    sql: 'запрос упорядочить отступы красиво',
    datosPrueba: 'фальшивые выдуманные сгенерировать пример строки',
  },
  formato: {
    intro:
      'Вставьте запрос, и он будет упорядочен: каждая часть на своей строке. Меняются только пробелы и заглавные буквы: запрос не выполняется и никуда не отправляется.',
    entrada: 'Запрос SQL',
    marcador: 'Вставьте сюда свой SQL',
    salida: 'После форматирования',
    sinResultado: 'Результат появится здесь',
    mayusculas: 'Ключевые слова заглавными буквами',
    sangria: 'Отступ',
    espacios: (n) => `Пробелов: ${n}`,
    sentencias: (n) => `Инструкций: ${n}`,
    largo: 'Запрос слишком длинный, чтобы форматировать его здесь.',
    nota: 'Правильность запроса не проверяется: он только упорядочивается.',
  },
  datos: {
    intro:
      'Составьте таблицу-пример и получите выдуманные строки для тестов. Ничего не взято у реального человека: адреса почты используют example.com.',
    columnas: 'Столбцы',
    nombreColumna: 'Имя столбца',
    tipo: 'Тип данных',
    quitar: (nombre) => `Удалить столбец ${nombre}`,
    anadir: 'Добавить столбец',
    maxColumnas: (n) => `Не больше столбцов: ${n}.`,
    filas: 'Строки',
    filasAyuda: (max) => `От 1 до ${max}.`,
    formato: 'Формат',
    tabla: 'Имя таблицы',
    regenerar: 'Другие данные',
    salida: 'Данные',
    tipos: {
      id: 'Номер строки (1, 2, 3…)',
      nombre: 'Имя',
      apellido: 'Фамилия',
      correo: 'Почта',
      telefono: 'Телефон',
      ciudad: 'Город',
      empresa: 'Компания',
      entero: 'Целое число',
      decimal: 'Дробное число',
      booleano: 'Да или нет (true/false)',
      fecha: 'Дата',
      fechaHora: 'Дата и время',
      uuid: 'UUID',
      frase: 'Короткий текст',
    },
    errores: {
      sinColumnas: 'Добавьте хотя бы один столбец.',
      nombreVacio: 'У одного из столбцов нет имени.',
      nombre: (n) =>
        `«${n}» не подходит как имя столбца. Используйте латинские буквы, цифры и подчёркивание, не начиная с цифры.`,
      repetido: (n) => `Столбец «${n}» повторяется.`,
      tabla: 'Введите имя таблицы: латинские буквы, цифры и подчёркивание.',
    },
  },
};

const tr: TextosSql = {
  tarjeta: {
    nombre: 'SQL',
    descripcion: 'Bir sorguyu biçimlendirin ve uydurma test verisi oluşturun.',
  },
  lista: {
    sql: {
      nombre: 'SQL: biçimlendir',
      descripcion: 'Bir SQL sorgusunu rahat okunacak şekilde düzenleyin.',
    },
    datosPrueba: {
      nombre: 'Test verisi',
      descripcion: 'Uygulamanızı denemek için JSON, CSV veya INSERT olarak uydurma satırlar.',
    },
  },
  pestanas: { sql: 'Biçimlendir', datosPrueba: 'Test verisi' },
  claves: {
    sql: 'sorgu düzenle girinti güzelleştir',
    datosPrueba: 'sahte uydurma üret örnek satırlar',
  },
  formato: {
    intro:
      'Bir sorgu yapıştırın, düzenlensin: her bölüm kendi satırında. Yalnızca boşluklar ve büyük harfler değişir: sorgu çalıştırılmaz ve hiçbir yere gönderilmez.',
    entrada: 'SQL sorgusu',
    marcador: 'SQL metninizi buraya yapıştırın',
    salida: 'Biçimlendirilmiş',
    sinResultado: 'Sonuç burada görünecek',
    mayusculas: 'Anahtar sözcükler büyük harfle',
    sangria: 'Girinti',
    espacios: (n) => `${n} boşluk`,
    sentencias: (n) => `Deyim sayısı: ${n}`,
    largo: 'Sorgu burada biçimlendirilemeyecek kadar uzun.',
    nota: 'Sorgunun doğru olup olmadığını denetlemez: yalnızca düzenler.',
  },
  datos: {
    intro:
      'Örnek bir tablo kurun ve testleriniz için uydurma satırlar alın. Hiçbir şey gerçek bir kişiden gelmez: e-posta adresleri example.com kullanır.',
    columnas: 'Sütunlar',
    nombreColumna: 'Sütun adı',
    tipo: 'Veri türü',
    quitar: (nombre) => `${nombre} sütununu kaldır`,
    anadir: 'Sütun ekle',
    maxColumnas: (n) => `En çok ${n} sütun.`,
    filas: 'Satır sayısı',
    filasAyuda: (max) => `1 ile ${max} arasında.`,
    formato: 'Biçim',
    tabla: 'Tablo adı',
    regenerar: 'Başka veri',
    salida: 'Veri',
    tipos: {
      id: 'Satır numarası (1, 2, 3…)',
      nombre: 'Ad',
      apellido: 'Soyad',
      correo: 'E-posta',
      telefono: 'Telefon',
      ciudad: 'Şehir',
      empresa: 'Şirket',
      entero: 'Tam sayı',
      decimal: 'Ondalıklı sayı',
      booleano: 'Evet veya hayır (true/false)',
      fecha: 'Tarih',
      fechaHora: 'Tarih ve saat',
      uuid: 'UUID',
      frase: 'Kısa metin',
    },
    errores: {
      sinColumnas: 'En az bir sütun ekleyin.',
      nombreVacio: 'Adı olmayan bir sütun var.',
      nombre: (n) =>
        `"${n}" sütun adı olarak kullanılamaz. İngilizce harfler, rakamlar ve alt çizgi kullanın; rakamla başlamayın.`,
      repetido: (n) => `"${n}" sütunu yineleniyor.`,
      tabla: 'Tablo adını yazın: İngilizce harfler, rakamlar ve alt çizgi.',
    },
  },
};

const uk: TextosSql = {
  tarjeta: {
    nombre: 'SQL',
    descripcion: 'Відформатувати запит і створити вигадані тестові дані.',
  },
  lista: {
    sql: {
      nombre: 'SQL: форматування',
      descripcion: 'Упорядкувати запит SQL, щоб його було зручно читати.',
    },
    datosPrueba: {
      nombre: 'Тестові дані',
      descripcion: 'Вигадані рядки в JSON, CSV або INSERT для перевірки вашого застосунку.',
    },
  },
  pestanas: { sql: 'Форматування', datosPrueba: 'Тестові дані' },
  claves: {
    sql: 'запит упорядкувати відступи гарно',
    datosPrueba: 'фальшиві вигадані згенерувати приклад рядки',
  },
  formato: {
    intro:
      'Вставте запит, і його буде впорядковано: кожна частина у своєму рядку. Змінюються лише пробіли та великі літери: запит не виконується й нікуди не надсилається.',
    entrada: 'Запит SQL',
    marcador: 'Вставте сюди свій SQL',
    salida: 'Після форматування',
    sinResultado: 'Результат з’явиться тут',
    mayusculas: 'Ключові слова великими літерами',
    sangria: 'Відступ',
    espacios: (n) => `Пробілів: ${n}`,
    sentencias: (n) => `Інструкцій: ${n}`,
    largo: 'Запит задовгий, щоб форматувати його тут.',
    nota: 'Правильність запиту не перевіряється: його лише впорядковують.',
  },
  datos: {
    intro:
      'Складіть таблицю-приклад і отримайте вигадані рядки для тестів. Нічого не взято в реальної людини: адреси пошти використовують example.com.',
    columnas: 'Стовпці',
    nombreColumna: 'Ім’я стовпця',
    tipo: 'Тип даних',
    quitar: (nombre) => `Вилучити стовпець ${nombre}`,
    anadir: 'Додати стовпець',
    maxColumnas: (n) => `Не більше стовпців: ${n}.`,
    filas: 'Рядки',
    filasAyuda: (max) => `Від 1 до ${max}.`,
    formato: 'Формат',
    tabla: 'Ім’я таблиці',
    regenerar: 'Інші дані',
    salida: 'Дані',
    tipos: {
      id: 'Номер рядка (1, 2, 3…)',
      nombre: 'Ім’я',
      apellido: 'Прізвище',
      correo: 'Пошта',
      telefono: 'Телефон',
      ciudad: 'Місто',
      empresa: 'Компанія',
      entero: 'Ціле число',
      decimal: 'Дробове число',
      booleano: 'Так або ні (true/false)',
      fecha: 'Дата',
      fechaHora: 'Дата й час',
      uuid: 'UUID',
      frase: 'Короткий текст',
    },
    errores: {
      sinColumnas: 'Додайте хоча б один стовпець.',
      nombreVacio: 'Один зі стовпців не має імені.',
      nombre: (n) =>
        `«${n}» не підходить як ім’я стовпця. Використовуйте латинські літери, цифри та підкреслення, не починаючи з цифри.`,
      repetido: (n) => `Стовпець «${n}» повторюється.`,
      tabla: 'Введіть ім’я таблиці: латинські літери, цифри та підкреслення.',
    },
  },
};

const zh: TextosSql = {
  tarjeta: {
    nombre: 'SQL',
    descripcion: '格式化查询，并生成虚构的测试数据。',
  },
  lista: {
    sql: { nombre: 'SQL：格式化', descripcion: '整理 SQL 查询，让它更容易阅读。' },
    datosPrueba: {
      nombre: '测试数据',
      descripcion: '生成 JSON、CSV 或 INSERT 形式的虚构数据行，用来测试您的应用。',
    },
  },
  pestanas: { sql: '格式化', datosPrueba: '测试数据' },
  claves: {
    sql: '查询 整理 缩进 美化',
    datosPrueba: '假数据 虚构 生成 示例 行',
  },
  formato: {
    intro:
      '粘贴一条查询，它会被整理好：每个部分各占一行。只改变空格和大小写：不会执行，也不会发送到任何地方。',
    entrada: 'SQL 查询',
    marcador: '在这里粘贴您的 SQL',
    salida: '格式化结果',
    sinResultado: '结果会显示在这里',
    mayusculas: '关键字大写',
    sangria: '缩进',
    espacios: (n) => `${n} 个空格`,
    sentencias: (n) => `语句数：${n}`,
    largo: '查询太长，无法在这里格式化。',
    nota: '不会检查查询是否正确：只负责整理。',
  },
  datos: {
    intro:
      '搭建一张示例表，获得用于测试的虚构数据行。没有任何数据来自真实的人：邮箱都使用 example.com。',
    columnas: '列',
    nombreColumna: '列名',
    tipo: '数据类型',
    quitar: (nombre) => `删除列 ${nombre}`,
    anadir: '添加列',
    maxColumnas: (n) => `最多 ${n} 列。`,
    filas: '行数',
    filasAyuda: (max) => `1 到 ${max}。`,
    formato: '格式',
    tabla: '表名',
    regenerar: '换一批数据',
    salida: '数据',
    tipos: {
      id: '行号（1、2、3…）',
      nombre: '名',
      apellido: '姓',
      correo: '邮箱',
      telefono: '电话',
      ciudad: '城市',
      empresa: '公司',
      entero: '整数',
      decimal: '小数',
      booleano: '是或否（true/false）',
      fecha: '日期',
      fechaHora: '日期和时间',
      uuid: 'UUID',
      frase: '短文本',
    },
    errores: {
      sinColumnas: '请至少添加一列。',
      nombreVacio: '有一列没有名称。',
      nombre: (n) => `“${n}”不能用作列名。请使用英文字母、数字和下划线，且不要以数字开头。`,
      repetido: (n) => `列“${n}”重复了。`,
      tabla: '请输入表名：英文字母、数字和下划线。',
    },
  },
};

export const textosSql = { es, en, fr, pt, de, hi, id, it, ja, ko, nl, pl, ru, tr, uk, zh };
