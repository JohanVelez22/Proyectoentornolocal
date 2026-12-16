/**
 * Textos de la tarjeta Texto (P8) y de sus pestañas nuevas (formato y contar, líneas, entidades
 * HTML y bases numéricas), en los 16 idiomas. `es` es la forma de referencia. Las pestañas
 * «Lista ↔ comas» y «NIT» conservan sus textos de siempre.
 */
const es = {
  tarjeta: {
    nombre: 'Texto',
    descripcion:
      'Mayúsculas y estilos de nombre, contar, ordenar líneas, entidades HTML, bases numéricas, listas y NIT.',
  },
  lista: {
    texto: {
      nombre: 'Texto: mayúsculas y contar',
      descripcion:
        'Pasar a mayúsculas, camelCase, snake_case o slug, y contar palabras y caracteres.',
    },
    lineasTexto: {
      nombre: 'Ordenar líneas',
      descripcion: 'Ordenar una lista y quitar líneas repetidas o vacías.',
    },
    entidadesHtml: {
      nombre: 'Entidades HTML',
      descripcion: 'Codificar y decodificar caracteres especiales de HTML.',
    },
    basesNumericas: {
      nombre: 'Bases numéricas',
      descripcion: 'Un número en decimal, hexadecimal, binario y octal.',
    },
  },
  pestanas: {
    texto: 'Formato',
    lineasTexto: 'Líneas',
    entidadesHtml: 'HTML',
    basesNumericas: 'Bases',
    listaComas: 'Lista ↔ comas',
    nit: 'NIT',
  },
  claves: {
    texto: 'mayúsculas minúsculas contar palabras caracteres',
    lineasTexto: 'ordenar duplicados repetidos limpiar alfabético',
    entidadesHtml: 'escapar codificar decodificar símbolos',
    basesNumericas: 'binario hexadecimal octal decimal convertir',
  },
  entrada: 'Texto',
  marcador: 'Escriba o pegue aquí su texto',
  salida: 'Resultado',
  sinResultado: 'El resultado aparecerá aquí',
  largo: 'El texto es demasiado largo para procesarlo aquí (más de 1 MB).',
  formato: {
    intro: 'Cambie las mayúsculas o el estilo de un nombre y vea cuánto mide el texto.',
    ejemplo: 'El nombre del usuario',
    estilo: 'Convertir a',
    estilos: {
      mayusculas: 'MAYÚSCULAS',
      minusculas: 'minúsculas',
      titulo: 'Cada Palabra',
      oracion: 'Tipo oración',
      slug: 'slug para URL',
    },
    cuenta: {
      caracteres: 'Caracteres',
      sinEspacios: 'Sin espacios',
      palabras: 'Palabras',
      lineas: 'Líneas',
      bytes: 'Bytes (UTF-8)',
    },
  },
  lineas: {
    intro:
      'Ordene una lista, quite las líneas repetidas o vacías y recorte los espacios que sobran.',
    orden: 'Orden',
    ordenes: {
      ninguno: 'Sin ordenar',
      az: 'A → Z',
      za: 'Z → A',
      invertir: 'Del final al principio',
    },
    opciones: {
      quitarDuplicados: 'Quitar repetidas',
      quitarVacias: 'Quitar vacías',
      recortar: 'Recortar espacios',
      ignorarMayusculas: 'Sin distinguir mayúsculas',
    },
    total: (n: number) => (n === 1 ? '1 línea' : `${n} líneas`),
    duplicadas: (n: number) => `Repetidas quitadas: ${n}`,
    vacias: (n: number) => `Vacías quitadas: ${n}`,
  },
  html: {
    intro:
      'Convierta los caracteres especiales en entidades HTML para mostrarlos tal cual en una página, o haga lo contrario.',
    modo: 'Qué hacer',
    modos: { codificar: 'Codificar', decodificar: 'Decodificar' },
    todo: 'Codificar también tildes y símbolos (para archivos que no son UTF-8)',
    desconocidas: (lista: string) => `Estas entidades no se conocen y se dejaron igual: ${lista}.`,
  },
  bases: {
    intro: 'Escriba un número entero y véalo en decimal, hexadecimal, binario y octal.',
    numero: 'Número',
    marcador: 'Por ejemplo: 255 o 0xFF',
    base: 'Está escrito en',
    nombres: { decimal: 'Decimal', hexadecimal: 'Hexadecimal', binario: 'Binario', octal: 'Octal' },
    prefijo: (base: string) => `Se leyó como ${base} por su prefijo.`,
    bits: (n: number) => (n === 1 ? 'Ocupa 1 bit.' : `Ocupa ${n} bits.`),
    errores: {
      digitos: (base: string) => `Hay caracteres que no son dígitos válidos en ${base}.`,
      largo: 'El número es demasiado largo.',
    },
  },
};

export type TextosTexto = typeof es;

const en: TextosTexto = {
  tarjeta: {
    nombre: 'Text',
    descripcion:
      'Letter case and naming styles, counting, sorting lines, HTML entities, number bases, lists and NIT.',
  },
  lista: {
    texto: {
      nombre: 'Text: case and count',
      descripcion:
        'Convert to uppercase, camelCase, snake_case or slug, and count words and characters.',
    },
    lineasTexto: {
      nombre: 'Sort lines',
      descripcion: 'Sort a list and remove repeated or empty lines.',
    },
    entidadesHtml: {
      nombre: 'HTML entities',
      descripcion: 'Encode and decode special HTML characters.',
    },
    basesNumericas: {
      nombre: 'Number bases',
      descripcion: 'A number in decimal, hexadecimal, binary and octal.',
    },
  },
  pestanas: {
    texto: 'Format',
    lineasTexto: 'Lines',
    entidadesHtml: 'HTML',
    basesNumericas: 'Bases',
    listaComas: 'List ↔ commas',
    nit: 'NIT',
  },
  claves: {
    texto: 'uppercase lowercase count words characters',
    lineasTexto: 'sort duplicates repeated clean alphabetical',
    entidadesHtml: 'escape encode decode symbols',
    basesNumericas: 'binary hexadecimal octal decimal convert',
  },
  entrada: 'Text',
  marcador: 'Type or paste your text here',
  salida: 'Result',
  sinResultado: 'The result will appear here',
  largo: 'The text is too long to process here (over 1 MB).',
  formato: {
    intro: 'Change the letter case or the naming style and see how long the text is.',
    ejemplo: 'The name of the user',
    estilo: 'Convert to',
    estilos: {
      mayusculas: 'UPPERCASE',
      minusculas: 'lowercase',
      titulo: 'Each Word',
      oracion: 'Sentence case',
      slug: 'slug for a URL',
    },
    cuenta: {
      caracteres: 'Characters',
      sinEspacios: 'Without spaces',
      palabras: 'Words',
      lineas: 'Lines',
      bytes: 'Bytes (UTF-8)',
    },
  },
  lineas: {
    intro: 'Sort a list, remove repeated or empty lines and trim leftover spaces.',
    orden: 'Order',
    ordenes: {
      ninguno: 'Unsorted',
      az: 'A → Z',
      za: 'Z → A',
      invertir: 'Last to first',
    },
    opciones: {
      quitarDuplicados: 'Remove repeated',
      quitarVacias: 'Remove empty',
      recortar: 'Trim spaces',
      ignorarMayusculas: 'Ignore letter case',
    },
    total: (n) => (n === 1 ? '1 line' : `${n} lines`),
    duplicadas: (n) => `Repeated removed: ${n}`,
    vacias: (n) => `Empty removed: ${n}`,
  },
  html: {
    intro:
      'Turn special characters into HTML entities to show them as they are on a page, or do the opposite.',
    modo: 'What to do',
    modos: { codificar: 'Encode', decodificar: 'Decode' },
    todo: 'Also encode accents and symbols (for files that are not UTF-8)',
    desconocidas: (lista) => `These entities are not known and were left as they are: ${lista}.`,
  },
  bases: {
    intro: 'Type a whole number and see it in decimal, hexadecimal, binary and octal.',
    numero: 'Number',
    marcador: 'For example: 255 or 0xFF',
    base: 'It is written in',
    nombres: { decimal: 'Decimal', hexadecimal: 'Hexadecimal', binario: 'Binary', octal: 'Octal' },
    prefijo: (base) => `It was read as ${base} because of its prefix.`,
    bits: (n) => (n === 1 ? 'It takes 1 bit.' : `It takes ${n} bits.`),
    errores: {
      digitos: (base) => `Some characters are not valid ${base} digits.`,
      largo: 'The number is too long.',
    },
  },
};

const fr: TextosTexto = {
  tarjeta: {
    nombre: 'Texte',
    descripcion:
      'Casse et styles de nommage, comptage, tri de lignes, entités HTML, bases numériques, listes et NIT.',
  },
  lista: {
    texto: {
      nombre: 'Texte : casse et comptage',
      descripcion:
        'Passer en majuscules, camelCase, snake_case ou slug, et compter les mots et les caractères.',
    },
    lineasTexto: {
      nombre: 'Trier des lignes',
      descripcion: 'Trier une liste et retirer les lignes répétées ou vides.',
    },
    entidadesHtml: {
      nombre: 'Entités HTML',
      descripcion: 'Encoder et décoder les caractères spéciaux du HTML.',
    },
    basesNumericas: {
      nombre: 'Bases numériques',
      descripcion: 'Un nombre en décimal, hexadécimal, binaire et octal.',
    },
  },
  pestanas: {
    texto: 'Format',
    lineasTexto: 'Lignes',
    entidadesHtml: 'HTML',
    basesNumericas: 'Bases',
    listaComas: 'Liste ↔ virgules',
    nit: 'NIT',
  },
  claves: {
    texto: 'majuscules minuscules compter mots caractères',
    lineasTexto: 'trier doublons répétées nettoyer alphabétique',
    entidadesHtml: 'échapper encoder décoder symboles',
    basesNumericas: 'binaire hexadécimal octal décimal convertir',
  },
  entrada: 'Texte',
  marcador: 'Saisissez ou collez votre texte ici',
  salida: 'Résultat',
  sinResultado: 'Le résultat apparaîtra ici',
  largo: 'Le texte est trop long pour être traité ici (plus de 1 Mo).',
  formato: {
    intro: 'Changez la casse ou le style de nommage et voyez la longueur du texte.',
    ejemplo: 'Le nom de la personne',
    estilo: 'Convertir en',
    estilos: {
      mayusculas: 'MAJUSCULES',
      minusculas: 'minuscules',
      titulo: 'Chaque Mot',
      oracion: 'Casse de phrase',
      slug: 'slug pour une URL',
    },
    cuenta: {
      caracteres: 'Caractères',
      sinEspacios: 'Sans espaces',
      palabras: 'Mots',
      lineas: 'Lignes',
      bytes: 'Octets (UTF-8)',
    },
  },
  lineas: {
    intro:
      'Triez une liste, retirez les lignes répétées ou vides et supprimez les espaces en trop.',
    orden: 'Ordre',
    ordenes: {
      ninguno: 'Sans tri',
      az: 'A → Z',
      za: 'Z → A',
      invertir: 'De la fin au début',
    },
    opciones: {
      quitarDuplicados: 'Retirer les répétées',
      quitarVacias: 'Retirer les vides',
      recortar: 'Supprimer les espaces',
      ignorarMayusculas: 'Ignorer la casse',
    },
    total: (n) => (n === 1 ? '1 ligne' : `${n} lignes`),
    duplicadas: (n) => `Répétées retirées : ${n}`,
    vacias: (n) => `Vides retirées : ${n}`,
  },
  html: {
    intro:
      'Transformez les caractères spéciaux en entités HTML pour les afficher tels quels dans une page, ou faites l’inverse.',
    modo: 'Que faire',
    modos: { codificar: 'Encoder', decodificar: 'Décoder' },
    todo: 'Encoder aussi les accents et les symboles (pour les fichiers qui ne sont pas en UTF-8)',
    desconocidas: (lista) =>
      `Ces entités ne sont pas connues et ont été laissées telles quelles : ${lista}.`,
  },
  bases: {
    intro: 'Saisissez un nombre entier et voyez-le en décimal, hexadécimal, binaire et octal.',
    numero: 'Nombre',
    marcador: 'Par exemple : 255 ou 0xFF',
    base: 'Il est écrit en',
    nombres: { decimal: 'Décimal', hexadecimal: 'Hexadécimal', binario: 'Binaire', octal: 'Octal' },
    prefijo: (base) => `Lu comme ${base} à cause de son préfixe.`,
    bits: (n) => (n === 1 ? 'Il occupe 1 bit.' : `Il occupe ${n} bits.`),
    errores: {
      digitos: (base) => `Certains caractères ne sont pas des chiffres valides en ${base}.`,
      largo: 'Le nombre est trop long.',
    },
  },
};

const pt: TextosTexto = {
  tarjeta: {
    nombre: 'Texto',
    descripcion:
      'Maiúsculas e estilos de nomes, contagem, ordenação de linhas, entidades HTML, bases numéricas, listas e NIT.',
  },
  lista: {
    texto: {
      nombre: 'Texto: maiúsculas e contagem',
      descripcion:
        'Passar para maiúsculas, camelCase, snake_case ou slug, e contar palavras e caracteres.',
    },
    lineasTexto: {
      nombre: 'Ordenar linhas',
      descripcion: 'Ordenar uma lista e remover linhas repetidas ou vazias.',
    },
    entidadesHtml: {
      nombre: 'Entidades HTML',
      descripcion: 'Codificar e decodificar caracteres especiais do HTML.',
    },
    basesNumericas: {
      nombre: 'Bases numéricas',
      descripcion: 'Um número em decimal, hexadecimal, binário e octal.',
    },
  },
  pestanas: {
    texto: 'Formato',
    lineasTexto: 'Linhas',
    entidadesHtml: 'HTML',
    basesNumericas: 'Bases',
    listaComas: 'Lista ↔ vírgulas',
    nit: 'NIT',
  },
  claves: {
    texto: 'maiúsculas minúsculas contar palavras caracteres',
    lineasTexto: 'ordenar duplicados repetidos limpar alfabético',
    entidadesHtml: 'escapar codificar decodificar símbolos',
    basesNumericas: 'binário hexadecimal octal decimal converter',
  },
  entrada: 'Texto',
  marcador: 'Escreva ou cole aqui o seu texto',
  salida: 'Resultado',
  sinResultado: 'O resultado vai aparecer aqui',
  largo: 'O texto é longo demais para ser processado aqui (mais de 1 MB).',
  formato: {
    intro: 'Troque as maiúsculas ou o estilo de um nome e veja o tamanho do texto.',
    ejemplo: 'O nome da pessoa',
    estilo: 'Converter para',
    estilos: {
      mayusculas: 'MAIÚSCULAS',
      minusculas: 'minúsculas',
      titulo: 'Cada Palavra',
      oracion: 'Tipo frase',
      slug: 'slug para URL',
    },
    cuenta: {
      caracteres: 'Caracteres',
      sinEspacios: 'Sem espaços',
      palabras: 'Palavras',
      lineas: 'Linhas',
      bytes: 'Bytes (UTF-8)',
    },
  },
  lineas: {
    intro: 'Ordene uma lista, remova as linhas repetidas ou vazias e apare os espaços que sobram.',
    orden: 'Ordem',
    ordenes: {
      ninguno: 'Sem ordenar',
      az: 'A → Z',
      za: 'Z → A',
      invertir: 'Do fim para o início',
    },
    opciones: {
      quitarDuplicados: 'Remover repetidas',
      quitarVacias: 'Remover vazias',
      recortar: 'Aparar espaços',
      ignorarMayusculas: 'Ignorar maiúsculas',
    },
    total: (n) => (n === 1 ? '1 linha' : `${n} linhas`),
    duplicadas: (n) => `Repetidas removidas: ${n}`,
    vacias: (n) => `Vazias removidas: ${n}`,
  },
  html: {
    intro:
      'Transforme os caracteres especiais em entidades HTML para exibi-los como estão em uma página, ou faça o contrário.',
    modo: 'O que fazer',
    modos: { codificar: 'Codificar', decodificar: 'Decodificar' },
    todo: 'Codificar também acentos e símbolos (para arquivos que não são UTF-8)',
    desconocidas: (lista) => `Estas entidades não são conhecidas e ficaram como estavam: ${lista}.`,
  },
  bases: {
    intro: 'Escreva um número inteiro e veja-o em decimal, hexadecimal, binário e octal.',
    numero: 'Número',
    marcador: 'Por exemplo: 255 ou 0xFF',
    base: 'Está escrito em',
    nombres: { decimal: 'Decimal', hexadecimal: 'Hexadecimal', binario: 'Binário', octal: 'Octal' },
    prefijo: (base) => `Foi lido como ${base} por causa do prefixo.`,
    bits: (n) => (n === 1 ? 'Ocupa 1 bit.' : `Ocupa ${n} bits.`),
    errores: {
      digitos: (base) => `Há caracteres que não são dígitos válidos em ${base}.`,
      largo: 'O número é longo demais.',
    },
  },
};

const de: TextosTexto = {
  tarjeta: {
    nombre: 'Text',
    descripcion:
      'Groß-/Kleinschreibung und Namensstile, Zählen, Zeilen sortieren, HTML-Entitäten, Zahlensysteme, Listen und NIT.',
  },
  lista: {
    texto: {
      nombre: 'Text: Schreibweise und Zählen',
      descripcion:
        'In Großbuchstaben, camelCase, snake_case oder Slug umwandeln und Wörter und Zeichen zählen.',
    },
    lineasTexto: {
      nombre: 'Zeilen sortieren',
      descripcion: 'Eine Liste sortieren und doppelte oder leere Zeilen entfernen.',
    },
    entidadesHtml: {
      nombre: 'HTML-Entitäten',
      descripcion: 'HTML-Sonderzeichen kodieren und dekodieren.',
    },
    basesNumericas: {
      nombre: 'Zahlensysteme',
      descripcion: 'Eine Zahl dezimal, hexadezimal, binär und oktal.',
    },
  },
  pestanas: {
    texto: 'Format',
    lineasTexto: 'Zeilen',
    entidadesHtml: 'HTML',
    basesNumericas: 'Basen',
    listaComas: 'Liste ↔ Kommas',
    nit: 'NIT',
  },
  claves: {
    texto: 'großbuchstaben kleinbuchstaben zählen wörter zeichen',
    lineasTexto: 'sortieren duplikate doppelte bereinigen alphabetisch',
    entidadesHtml: 'maskieren kodieren dekodieren sonderzeichen',
    basesNumericas: 'binär hexadezimal oktal dezimal umrechnen',
  },
  entrada: 'Text',
  marcador: 'Text hier eingeben oder einfügen',
  salida: 'Ergebnis',
  sinResultado: 'Das Ergebnis erscheint hier',
  largo: 'Der Text ist zu lang, um ihn hier zu verarbeiten (mehr als 1 MB).',
  formato: {
    intro: 'Ändern Sie die Schreibweise oder den Namensstil und sehen Sie, wie lang der Text ist.',
    ejemplo: 'Der Name des Benutzers',
    estilo: 'Umwandeln in',
    estilos: {
      mayusculas: 'GROSSBUCHSTABEN',
      minusculas: 'kleinbuchstaben',
      titulo: 'Jedes Wort Groß',
      oracion: 'Satzschreibweise',
      slug: 'Slug für eine URL',
    },
    cuenta: {
      caracteres: 'Zeichen',
      sinEspacios: 'Ohne Leerzeichen',
      palabras: 'Wörter',
      lineas: 'Zeilen',
      bytes: 'Bytes (UTF-8)',
    },
  },
  lineas: {
    intro:
      'Sortieren Sie eine Liste, entfernen Sie doppelte oder leere Zeilen und überflüssige Leerzeichen.',
    orden: 'Reihenfolge',
    ordenes: {
      ninguno: 'Unsortiert',
      az: 'A → Z',
      za: 'Z → A',
      invertir: 'Von hinten nach vorn',
    },
    opciones: {
      quitarDuplicados: 'Doppelte entfernen',
      quitarVacias: 'Leere entfernen',
      recortar: 'Leerzeichen kürzen',
      ignorarMayusculas: 'Groß-/Kleinschreibung ignorieren',
    },
    total: (n) => (n === 1 ? '1 Zeile' : `${n} Zeilen`),
    duplicadas: (n) => `Doppelte entfernt: ${n}`,
    vacias: (n) => `Leere entfernt: ${n}`,
  },
  html: {
    intro:
      'Wandeln Sie Sonderzeichen in HTML-Entitäten um, damit sie auf einer Seite unverändert erscheinen, oder umgekehrt.',
    modo: 'Aktion',
    modos: { codificar: 'Kodieren', decodificar: 'Dekodieren' },
    todo: 'Auch Akzente und Symbole kodieren (für Dateien, die nicht UTF-8 sind)',
    desconocidas: (lista) =>
      `Diese Entitäten sind nicht bekannt und wurden unverändert gelassen: ${lista}.`,
  },
  bases: {
    intro: 'Geben Sie eine ganze Zahl ein und sehen Sie sie dezimal, hexadezimal, binär und oktal.',
    numero: 'Zahl',
    marcador: 'Zum Beispiel: 255 oder 0xFF',
    base: 'Geschrieben als',
    nombres: { decimal: 'Dezimal', hexadecimal: 'Hexadezimal', binario: 'Binär', octal: 'Oktal' },
    prefijo: (base) => `Wegen des Präfixes als ${base} gelesen.`,
    bits: (n) => (n === 1 ? 'Belegt 1 Bit.' : `Belegt ${n} Bits.`),
    errores: {
      digitos: (base) => `Einige Zeichen sind keine gültigen Ziffern für ${base}.`,
      largo: 'Die Zahl ist zu lang.',
    },
  },
};

const hi: TextosTexto = {
  tarjeta: {
    nombre: 'टेक्स्ट',
    descripcion:
      'बड़े-छोटे अक्षर और नाम की शैलियाँ, गिनती, पंक्तियाँ क्रम में लगाना, HTML एंटिटी, संख्या आधार, सूचियाँ और NIT।',
  },
  lista: {
    texto: {
      nombre: 'टेक्स्ट: अक्षर और गिनती',
      descripcion: 'बड़े अक्षर, camelCase, snake_case या slug में बदलें, और शब्द व अक्षर गिनें।',
    },
    lineasTexto: {
      nombre: 'पंक्तियाँ क्रम में लगाएँ',
      descripcion: 'सूची को क्रम में लगाएँ और दोहराई गई या खाली पंक्तियाँ हटाएँ।',
    },
    entidadesHtml: {
      nombre: 'HTML एंटिटी',
      descripcion: 'HTML के विशेष अक्षरों को एन्कोड और डिकोड करें।',
    },
    basesNumericas: {
      nombre: 'संख्या आधार',
      descripcion: 'कोई संख्या दशमलव, हेक्साडेसिमल, बाइनरी और ऑक्टल में।',
    },
  },
  pestanas: {
    texto: 'फ़ॉर्मैट',
    lineasTexto: 'पंक्तियाँ',
    entidadesHtml: 'HTML',
    basesNumericas: 'आधार',
    listaComas: 'सूची ↔ अल्पविराम',
    nit: 'NIT',
  },
  claves: {
    texto: 'बड़े छोटे गिनती शब्द अक्षर',
    lineasTexto: 'क्रम डुप्लिकेट दोहराव साफ़ वर्णानुक्रम',
    entidadesHtml: 'एस्केप एन्कोड डिकोड चिह्न',
    basesNumericas: 'बाइनरी हेक्साडेसिमल ऑक्टल दशमलव बदलना',
  },
  entrada: 'टेक्स्ट',
  marcador: 'अपना टेक्स्ट यहाँ लिखें या चिपकाएँ',
  salida: 'परिणाम',
  sinResultado: 'परिणाम यहाँ दिखेगा',
  largo: 'टेक्स्ट यहाँ प्रोसेस करने के लिए बहुत लंबा है (1 MB से ज़्यादा)।',
  formato: {
    intro: 'अक्षरों का आकार या नाम की शैली बदलें और देखें कि टेक्स्ट कितना लंबा है।',
    ejemplo: 'The name of the user',
    estilo: 'इसमें बदलें',
    estilos: {
      mayusculas: 'बड़े अक्षर (UPPERCASE)',
      minusculas: 'छोटे अक्षर (lowercase)',
      titulo: 'हर शब्द बड़े अक्षर से',
      oracion: 'वाक्य की तरह',
      slug: 'URL के लिए slug',
    },
    cuenta: {
      caracteres: 'अक्षर',
      sinEspacios: 'स्पेस के बिना',
      palabras: 'शब्द',
      lineas: 'पंक्तियाँ',
      bytes: 'बाइट (UTF-8)',
    },
  },
  lineas: {
    intro: 'सूची को क्रम में लगाएँ, दोहराई गई या खाली पंक्तियाँ हटाएँ और फ़ालतू स्पेस काटें।',
    orden: 'क्रम',
    ordenes: {
      ninguno: 'बिना क्रम',
      az: 'A → Z',
      za: 'Z → A',
      invertir: 'अंत से शुरू तक',
    },
    opciones: {
      quitarDuplicados: 'दोहराई गई हटाएँ',
      quitarVacias: 'खाली हटाएँ',
      recortar: 'स्पेस काटें',
      ignorarMayusculas: 'बड़े-छोटे अक्षर में फ़र्क़ न करें',
    },
    total: (n) => `${n} पंक्तियाँ`,
    duplicadas: (n) => `${n} दोहराई गई हटाई गईं`,
    vacias: (n) => `${n} खाली हटाई गईं`,
  },
  html: {
    intro: 'विशेष अक्षरों को HTML एंटिटी में बदलें ताकि वे पेज पर जैसे हैं वैसे दिखें, या इसका उलटा करें।',
    modo: 'क्या करना है',
    modos: { codificar: 'एन्कोड करें', decodificar: 'डिकोड करें' },
    todo: 'मात्रा-चिह्न और प्रतीक भी एन्कोड करें (उन फ़ाइलों के लिए जो UTF-8 नहीं हैं)',
    desconocidas: (lista) => `ये एंटिटी ज्ञात नहीं हैं और वैसी ही छोड़ी गईं: ${lista}।`,
  },
  bases: {
    intro: 'कोई पूर्णांक लिखें और उसे दशमलव, हेक्साडेसिमल, बाइनरी और ऑक्टल में देखें।',
    numero: 'संख्या',
    marcador: 'उदाहरण: 255 या 0xFF',
    base: 'यह इसमें लिखी है',
    nombres: {
      decimal: 'दशमलव',
      hexadecimal: 'हेक्साडेसिमल',
      binario: 'बाइनरी',
      octal: 'ऑक्टल',
    },
    prefijo: (base) => `उपसर्ग के कारण इसे ${base} माना गया।`,
    bits: (n) => `यह ${n} बिट लेती है।`,
    errores: {
      digitos: (base) => `कुछ अक्षर ${base} के मान्य अंक नहीं हैं।`,
      largo: 'संख्या बहुत लंबी है।',
    },
  },
};

const id: TextosTexto = {
  tarjeta: {
    nombre: 'Teks',
    descripcion:
      'Huruf besar dan gaya penamaan, menghitung, mengurutkan baris, entitas HTML, basis bilangan, daftar, dan NIT.',
  },
  lista: {
    texto: {
      nombre: 'Teks: huruf besar dan hitung',
      descripcion:
        'Ubah menjadi huruf besar, camelCase, snake_case, atau slug, serta hitung kata dan karakter.',
    },
    lineasTexto: {
      nombre: 'Urutkan baris',
      descripcion: 'Mengurutkan daftar dan menghapus baris yang berulang atau kosong.',
    },
    entidadesHtml: {
      nombre: 'Entitas HTML',
      descripcion: 'Mengodekan dan mendekodekan karakter khusus HTML.',
    },
    basesNumericas: {
      nombre: 'Basis bilangan',
      descripcion: 'Sebuah bilangan dalam desimal, heksadesimal, biner, dan oktal.',
    },
  },
  pestanas: {
    texto: 'Format',
    lineasTexto: 'Baris',
    entidadesHtml: 'HTML',
    basesNumericas: 'Basis',
    listaComas: 'Daftar ↔ koma',
    nit: 'NIT',
  },
  claves: {
    texto: 'kapital kecil hitung kata karakter',
    lineasTexto: 'urutkan duplikat berulang bersihkan abjad',
    entidadesHtml: 'escape kodekan dekodekan simbol',
    basesNumericas: 'biner heksadesimal oktal desimal konversi',
  },
  entrada: 'Teks',
  marcador: 'Ketik atau tempel teks Anda di sini',
  salida: 'Hasil',
  sinResultado: 'Hasilnya akan muncul di sini',
  largo: 'Teks terlalu panjang untuk diproses di sini (lebih dari 1 MB).',
  formato: {
    intro: 'Ubah huruf besar-kecil atau gaya penamaan dan lihat panjang teksnya.',
    ejemplo: 'Nama dari pengguna',
    estilo: 'Ubah menjadi',
    estilos: {
      mayusculas: 'HURUF BESAR',
      minusculas: 'huruf kecil',
      titulo: 'Setiap Kata',
      oracion: 'Gaya kalimat',
      slug: 'slug untuk URL',
    },
    cuenta: {
      caracteres: 'Karakter',
      sinEspacios: 'Tanpa spasi',
      palabras: 'Kata',
      lineas: 'Baris',
      bytes: 'Byte (UTF-8)',
    },
  },
  lineas: {
    intro:
      'Urutkan daftar, hapus baris yang berulang atau kosong, dan pangkas spasi yang berlebih.',
    orden: 'Urutan',
    ordenes: {
      ninguno: 'Tanpa diurutkan',
      az: 'A → Z',
      za: 'Z → A',
      invertir: 'Dari akhir ke awal',
    },
    opciones: {
      quitarDuplicados: 'Hapus yang berulang',
      quitarVacias: 'Hapus yang kosong',
      recortar: 'Pangkas spasi',
      ignorarMayusculas: 'Abaikan huruf besar-kecil',
    },
    total: (n) => `${n} baris`,
    duplicadas: (n) => `${n} baris berulang dihapus`,
    vacias: (n) => `${n} baris kosong dihapus`,
  },
  html: {
    intro:
      'Ubah karakter khusus menjadi entitas HTML agar tampil apa adanya di halaman, atau lakukan sebaliknya.',
    modo: 'Tindakan',
    modos: { codificar: 'Kodekan', decodificar: 'Dekodekan' },
    todo: 'Kodekan juga aksen dan simbol (untuk berkas yang bukan UTF-8)',
    desconocidas: (lista) => `Entitas ini tidak dikenal dan dibiarkan apa adanya: ${lista}.`,
  },
  bases: {
    intro: 'Ketik bilangan bulat dan lihat dalam desimal, heksadesimal, biner, dan oktal.',
    numero: 'Bilangan',
    marcador: 'Contoh: 255 atau 0xFF',
    base: 'Ditulis dalam',
    nombres: { decimal: 'Desimal', hexadecimal: 'Heksadesimal', binario: 'Biner', octal: 'Oktal' },
    prefijo: (base) => `Dibaca sebagai ${base} karena awalannya.`,
    bits: (n) => `Memakai ${n} bit.`,
    errores: {
      digitos: (base) => `Ada karakter yang bukan digit ${base} yang sah.`,
      largo: 'Bilangan terlalu panjang.',
    },
  },
};

const it: TextosTexto = {
  tarjeta: {
    nombre: 'Testo',
    descripcion:
      'Maiuscole e stili dei nomi, conteggio, ordinamento di righe, entità HTML, basi numeriche, elenchi e NIT.',
  },
  lista: {
    texto: {
      nombre: 'Testo: maiuscole e conteggio',
      descripcion:
        'Convertire in maiuscole, camelCase, snake_case o slug, e contare parole e caratteri.',
    },
    lineasTexto: {
      nombre: 'Ordinare righe',
      descripcion: 'Ordinare un elenco e togliere le righe ripetute o vuote.',
    },
    entidadesHtml: {
      nombre: 'Entità HTML',
      descripcion: 'Codificare e decodificare i caratteri speciali dell’HTML.',
    },
    basesNumericas: {
      nombre: 'Basi numeriche',
      descripcion: 'Un numero in decimale, esadecimale, binario e ottale.',
    },
  },
  pestanas: {
    texto: 'Formato',
    lineasTexto: 'Righe',
    entidadesHtml: 'HTML',
    basesNumericas: 'Basi',
    listaComas: 'Elenco ↔ virgole',
    nit: 'NIT',
  },
  claves: {
    texto: 'maiuscole minuscole contare parole caratteri',
    lineasTexto: 'ordinare duplicati ripetute pulire alfabetico',
    entidadesHtml: 'escape codificare decodificare simboli',
    basesNumericas: 'binario esadecimale ottale decimale convertire',
  },
  entrada: 'Testo',
  marcador: 'Scriva o incolli qui il testo',
  salida: 'Risultato',
  sinResultado: 'Il risultato apparirà qui',
  largo: 'Il testo è troppo lungo per essere elaborato qui (più di 1 MB).',
  formato: {
    intro: 'Cambi le maiuscole o lo stile di un nome e veda quanto è lungo il testo.',
    ejemplo: 'Il nome della persona',
    estilo: 'Converti in',
    estilos: {
      mayusculas: 'MAIUSCOLE',
      minusculas: 'minuscole',
      titulo: 'Ogni Parola',
      oracion: 'Stile frase',
      slug: 'slug per URL',
    },
    cuenta: {
      caracteres: 'Caratteri',
      sinEspacios: 'Senza spazi',
      palabras: 'Parole',
      lineas: 'Righe',
      bytes: 'Byte (UTF-8)',
    },
  },
  lineas: {
    intro: 'Ordini un elenco, tolga le righe ripetute o vuote ed elimini gli spazi in eccesso.',
    orden: 'Ordine',
    ordenes: {
      ninguno: 'Senza ordinare',
      az: 'A → Z',
      za: 'Z → A',
      invertir: 'Dalla fine all’inizio',
    },
    opciones: {
      quitarDuplicados: 'Togli le ripetute',
      quitarVacias: 'Togli le vuote',
      recortar: 'Elimina gli spazi',
      ignorarMayusculas: 'Ignora le maiuscole',
    },
    total: (n) => (n === 1 ? '1 riga' : `${n} righe`),
    duplicadas: (n) => `Ripetute tolte: ${n}`,
    vacias: (n) => `Vuote tolte: ${n}`,
  },
  html: {
    intro:
      'Trasformi i caratteri speciali in entità HTML per mostrarli così come sono in una pagina, oppure faccia il contrario.',
    modo: 'Che cosa fare',
    modos: { codificar: 'Codifica', decodificar: 'Decodifica' },
    todo: 'Codifica anche accenti e simboli (per i file che non sono UTF-8)',
    desconocidas: (lista) =>
      `Queste entità non sono riconosciute e sono rimaste invariate: ${lista}.`,
  },
  bases: {
    intro: 'Scriva un numero intero e lo veda in decimale, esadecimale, binario e ottale.',
    numero: 'Numero',
    marcador: 'Per esempio: 255 o 0xFF',
    base: 'È scritto in',
    nombres: {
      decimal: 'Decimale',
      hexadecimal: 'Esadecimale',
      binario: 'Binario',
      octal: 'Ottale',
    },
    prefijo: (base) => `Letto come ${base} per via del prefisso.`,
    bits: (n) => (n === 1 ? 'Occupa 1 bit.' : `Occupa ${n} bit.`),
    errores: {
      digitos: (base) => `Alcuni caratteri non sono cifre valide in ${base}.`,
      largo: 'Il numero è troppo lungo.',
    },
  },
};

const ja: TextosTexto = {
  tarjeta: {
    nombre: 'テキスト',
    descripcion:
      '大文字・小文字と命名スタイル、文字数カウント、行の並べ替え、HTML エンティティ、基数変換、リスト、NIT。',
  },
  lista: {
    texto: {
      nombre: 'テキスト：大文字変換とカウント',
      descripcion: '大文字、camelCase、snake_case、slug に変換し、単語数と文字数を数えます。',
    },
    lineasTexto: {
      nombre: '行の並べ替え',
      descripcion: 'リストを並べ替え、重複した行や空の行を取り除きます。',
    },
    entidadesHtml: {
      nombre: 'HTML エンティティ',
      descripcion: 'HTML の特殊文字をエンコード・デコードします。',
    },
    basesNumericas: {
      nombre: '基数変換',
      descripcion: '数値を 10 進、16 進、2 進、8 進で表示します。',
    },
  },
  pestanas: {
    texto: '書式',
    lineasTexto: '行',
    entidadesHtml: 'HTML',
    basesNumericas: '基数',
    listaComas: 'リスト ↔ カンマ',
    nit: 'NIT',
  },
  claves: {
    texto: '大文字 小文字 カウント 単語 文字数',
    lineasTexto: '並べ替え 重複 ソート 整理 五十音',
    entidadesHtml: 'エスケープ エンコード デコード 記号',
    basesNumericas: '2進 16進 8進 10進 変換',
  },
  entrada: 'テキスト',
  marcador: 'ここにテキストを入力するか貼り付けてください',
  salida: '結果',
  sinResultado: '結果はここに表示されます',
  largo: 'テキストが長すぎるため、ここでは処理できません（1 MB 超）。',
  formato: {
    intro: '大文字・小文字や命名スタイルを変換し、テキストの長さを確認できます。',
    ejemplo: 'The name of the user',
    estilo: '変換先',
    estilos: {
      mayusculas: '大文字（UPPERCASE）',
      minusculas: '小文字（lowercase）',
      titulo: '各単語の先頭を大文字',
      oracion: '文の先頭だけ大文字',
      slug: 'URL 用の slug',
    },
    cuenta: {
      caracteres: '文字数',
      sinEspacios: '空白を除く',
      palabras: '単語数',
      lineas: '行数',
      bytes: 'バイト数（UTF-8）',
    },
  },
  lineas: {
    intro: 'リストを並べ替え、重複した行や空の行を取り除き、余分な空白を削除します。',
    orden: '順序',
    ordenes: {
      ninguno: '並べ替えない',
      az: 'A → Z',
      za: 'Z → A',
      invertir: '末尾から先頭へ',
    },
    opciones: {
      quitarDuplicados: '重複を削除',
      quitarVacias: '空行を削除',
      recortar: '前後の空白を削除',
      ignorarMayusculas: '大文字と小文字を区別しない',
    },
    total: (n) => `${n} 行`,
    duplicadas: (n) => `重複 ${n} 行を削除`,
    vacias: (n) => `空行 ${n} 行を削除`,
  },
  html: {
    intro:
      '特殊文字を HTML エンティティに変換してページにそのまま表示できるようにします。逆の変換もできます。',
    modo: '操作',
    modos: { codificar: 'エンコード', decodificar: 'デコード' },
    todo: 'アクセント付き文字や記号もエンコードする（UTF-8 ではないファイル向け）',
    desconocidas: (lista) => `次のエンティティは不明なため、そのまま残しました：${lista}。`,
  },
  bases: {
    intro: '整数を入力すると、10 進、16 進、2 進、8 進で表示します。',
    numero: '数値',
    marcador: '例: 255 または 0xFF',
    base: '入力した基数',
    nombres: { decimal: '10 進', hexadecimal: '16 進', binario: '2 進', octal: '8 進' },
    prefijo: (base) => `接頭辞があるため ${base} として読み取りました。`,
    bits: (n) => `${n} ビット必要です。`,
    errores: {
      digitos: (base) => `${base}の数字として使えない文字があります。`,
      largo: '数値が長すぎます。',
    },
  },
};

const ko: TextosTexto = {
  tarjeta: {
    nombre: '텍스트',
    descripcion:
      '대소문자와 이름 표기 방식, 글자 수 세기, 줄 정렬, HTML 엔티티, 진법 변환, 목록, NIT.',
  },
  lista: {
    texto: {
      nombre: '텍스트: 대소문자와 글자 수',
      descripcion: '대문자, camelCase, snake_case, slug로 바꾸고 단어와 글자 수를 셉니다.',
    },
    lineasTexto: {
      nombre: '줄 정렬',
      descripcion: '목록을 정렬하고 중복되거나 빈 줄을 지웁니다.',
    },
    entidadesHtml: {
      nombre: 'HTML 엔티티',
      descripcion: 'HTML 특수 문자를 인코딩하고 디코딩합니다.',
    },
    basesNumericas: {
      nombre: '진법 변환',
      descripcion: '숫자를 10진수, 16진수, 2진수, 8진수로 봅니다.',
    },
  },
  pestanas: {
    texto: '서식',
    lineasTexto: '줄',
    entidadesHtml: 'HTML',
    basesNumericas: '진법',
    listaComas: '목록 ↔ 쉼표',
    nit: 'NIT',
  },
  claves: {
    texto: '대문자 소문자 글자수 단어 문자',
    lineasTexto: '정렬 중복 반복 정리 가나다',
    entidadesHtml: '이스케이프 인코딩 디코딩 기호',
    basesNumericas: '2진수 16진수 8진수 10진수 변환',
  },
  entrada: '텍스트',
  marcador: '여기에 텍스트를 입력하거나 붙여 넣으세요',
  salida: '결과',
  sinResultado: '결과가 여기에 표시됩니다',
  largo: '텍스트가 너무 길어 여기서 처리할 수 없습니다(1 MB 초과).',
  formato: {
    intro: '대소문자나 이름 표기 방식을 바꾸고 텍스트 길이를 확인하세요.',
    ejemplo: 'The name of the user',
    estilo: '변환 형식',
    estilos: {
      mayusculas: '대문자(UPPERCASE)',
      minusculas: '소문자(lowercase)',
      titulo: '단어마다 첫 글자 대문자',
      oracion: '문장 첫 글자만 대문자',
      slug: 'URL용 slug',
    },
    cuenta: {
      caracteres: '글자 수',
      sinEspacios: '공백 제외',
      palabras: '단어 수',
      lineas: '줄 수',
      bytes: '바이트(UTF-8)',
    },
  },
  lineas: {
    intro: '목록을 정렬하고, 중복되거나 빈 줄을 지우고, 남는 공백을 잘라 냅니다.',
    orden: '순서',
    ordenes: {
      ninguno: '정렬 안 함',
      az: 'A → Z',
      za: 'Z → A',
      invertir: '끝에서 처음으로',
    },
    opciones: {
      quitarDuplicados: '중복 지우기',
      quitarVacias: '빈 줄 지우기',
      recortar: '공백 자르기',
      ignorarMayusculas: '대소문자 구분 안 함',
    },
    total: (n) => `${n}줄`,
    duplicadas: (n) => `중복 ${n}줄 지움`,
    vacias: (n) => `빈 줄 ${n}줄 지움`,
  },
  html: {
    intro: '특수 문자를 HTML 엔티티로 바꿔 페이지에 그대로 보이게 하거나, 반대로 되돌립니다.',
    modo: '작업',
    modos: { codificar: '인코딩', decodificar: '디코딩' },
    todo: '악센트 문자와 기호도 인코딩(UTF-8이 아닌 파일용)',
    desconocidas: (lista) => `다음 엔티티는 알 수 없어 그대로 두었습니다: ${lista}.`,
  },
  bases: {
    intro: '정수를 입력하면 10진수, 16진수, 2진수, 8진수로 보여 줍니다.',
    numero: '숫자',
    marcador: '예: 255 또는 0xFF',
    base: '입력한 진법',
    nombres: { decimal: '10진수', hexadecimal: '16진수', binario: '2진수', octal: '8진수' },
    prefijo: (base) => `접두사 때문에 ${base}로 읽었습니다.`,
    bits: (n) => `${n}비트를 차지합니다.`,
    errores: {
      digitos: (base) => `${base}에서 쓸 수 없는 문자가 있습니다.`,
      largo: '숫자가 너무 깁니다.',
    },
  },
};

const nl: TextosTexto = {
  tarjeta: {
    nombre: 'Tekst',
    descripcion:
      'Hoofdletters en naamstijlen, tellen, regels sorteren, HTML-entiteiten, talstelsels, lijsten en NIT.',
  },
  lista: {
    texto: {
      nombre: 'Tekst: hoofdletters en tellen',
      descripcion:
        'Omzetten naar hoofdletters, camelCase, snake_case of slug, en woorden en tekens tellen.',
    },
    lineasTexto: {
      nombre: 'Regels sorteren',
      descripcion: 'Een lijst sorteren en herhaalde of lege regels verwijderen.',
    },
    entidadesHtml: {
      nombre: 'HTML-entiteiten',
      descripcion: 'Speciale HTML-tekens coderen en decoderen.',
    },
    basesNumericas: {
      nombre: 'Talstelsels',
      descripcion: 'Een getal in decimaal, hexadecimaal, binair en octaal.',
    },
  },
  pestanas: {
    texto: 'Opmaak',
    lineasTexto: 'Regels',
    entidadesHtml: 'HTML',
    basesNumericas: 'Stelsels',
    listaComas: 'Lijst ↔ komma’s',
    nit: 'NIT',
  },
  claves: {
    texto: 'hoofdletters kleine tellen woorden tekens',
    lineasTexto: 'sorteren duplicaten herhaalde opschonen alfabetisch',
    entidadesHtml: 'escapen coderen decoderen symbolen',
    basesNumericas: 'binair hexadecimaal octaal decimaal omrekenen',
  },
  entrada: 'Tekst',
  marcador: 'Typ of plak hier uw tekst',
  salida: 'Resultaat',
  sinResultado: 'Het resultaat verschijnt hier',
  largo: 'De tekst is te lang om hier te verwerken (meer dan 1 MB).',
  formato: {
    intro: 'Wijzig de hoofdletters of de naamstijl en zie hoe lang de tekst is.',
    ejemplo: 'De naam van de gebruiker',
    estilo: 'Omzetten naar',
    estilos: {
      mayusculas: 'HOOFDLETTERS',
      minusculas: 'kleine letters',
      titulo: 'Elk Woord',
      oracion: 'Zoals een zin',
      slug: 'slug voor een URL',
    },
    cuenta: {
      caracteres: 'Tekens',
      sinEspacios: 'Zonder spaties',
      palabras: 'Woorden',
      lineas: 'Regels',
      bytes: 'Bytes (UTF-8)',
    },
  },
  lineas: {
    intro: 'Sorteer een lijst, verwijder herhaalde of lege regels en haal overtollige spaties weg.',
    orden: 'Volgorde',
    ordenes: {
      ninguno: 'Niet sorteren',
      az: 'A → Z',
      za: 'Z → A',
      invertir: 'Van achter naar voren',
    },
    opciones: {
      quitarDuplicados: 'Herhaalde verwijderen',
      quitarVacias: 'Lege verwijderen',
      recortar: 'Spaties weghalen',
      ignorarMayusculas: 'Hoofdletters negeren',
    },
    total: (n) => (n === 1 ? '1 regel' : `${n} regels`),
    duplicadas: (n) => `Herhaalde verwijderd: ${n}`,
    vacias: (n) => `Lege verwijderd: ${n}`,
  },
  html: {
    intro:
      'Zet speciale tekens om in HTML-entiteiten zodat ze ongewijzigd op een pagina verschijnen, of doe het omgekeerde.',
    modo: 'Actie',
    modos: { codificar: 'Coderen', decodificar: 'Decoderen' },
    todo: 'Ook accenten en symbolen coderen (voor bestanden die geen UTF-8 zijn)',
    desconocidas: (lista) =>
      `Deze entiteiten zijn niet bekend en zijn ongewijzigd gelaten: ${lista}.`,
  },
  bases: {
    intro: 'Typ een geheel getal en bekijk het in decimaal, hexadecimaal, binair en octaal.',
    numero: 'Getal',
    marcador: 'Bijvoorbeeld: 255 of 0xFF',
    base: 'Het is geschreven in',
    nombres: {
      decimal: 'Decimaal',
      hexadecimal: 'Hexadecimaal',
      binario: 'Binair',
      octal: 'Octaal',
    },
    prefijo: (base) => `Gelezen als ${base} vanwege het voorvoegsel.`,
    bits: (n) => (n === 1 ? 'Het gebruikt 1 bit.' : `Het gebruikt ${n} bits.`),
    errores: {
      digitos: (base) => `Sommige tekens zijn geen geldige cijfers in ${base}.`,
      largo: 'Het getal is te lang.',
    },
  },
};

const pl: TextosTexto = {
  tarjeta: {
    nombre: 'Tekst',
    descripcion:
      'Wielkość liter i style nazw, liczenie, sortowanie wierszy, encje HTML, systemy liczbowe, listy i NIT.',
  },
  lista: {
    texto: {
      nombre: 'Tekst: wielkość liter i liczenie',
      descripcion:
        'Zamiana na wielkie litery, camelCase, snake_case lub slug oraz liczenie słów i znaków.',
    },
    lineasTexto: {
      nombre: 'Sortowanie wierszy',
      descripcion: 'Posortować listę i usunąć powtórzone lub puste wiersze.',
    },
    entidadesHtml: {
      nombre: 'Encje HTML',
      descripcion: 'Kodowanie i dekodowanie znaków specjalnych HTML.',
    },
    basesNumericas: {
      nombre: 'Systemy liczbowe',
      descripcion: 'Liczba w systemie dziesiętnym, szesnastkowym, dwójkowym i ósemkowym.',
    },
  },
  pestanas: {
    texto: 'Format',
    lineasTexto: 'Wiersze',
    entidadesHtml: 'HTML',
    basesNumericas: 'Systemy',
    listaComas: 'Lista ↔ przecinki',
    nit: 'NIT',
  },
  claves: {
    texto: 'wielkie małe liczenie słowa znaki',
    lineasTexto: 'sortowanie duplikaty powtórzone czyszczenie alfabetycznie',
    entidadesHtml: 'escape kodowanie dekodowanie symbole',
    basesNumericas: 'dwójkowy szesnastkowy ósemkowy dziesiętny przeliczanie',
  },
  entrada: 'Tekst',
  marcador: 'Wpisz lub wklej tutaj tekst',
  salida: 'Wynik',
  sinResultado: 'Wynik pojawi się tutaj',
  largo: 'Tekst jest za długi, aby go tutaj przetworzyć (ponad 1 MB).',
  formato: {
    intro: 'Zmień wielkość liter lub styl nazwy i sprawdź, jak długi jest tekst.',
    ejemplo: 'Nazwa tego konta',
    estilo: 'Zamień na',
    estilos: {
      mayusculas: 'WIELKIE LITERY',
      minusculas: 'małe litery',
      titulo: 'Każde Słowo',
      oracion: 'Jak w zdaniu',
      slug: 'slug do adresu URL',
    },
    cuenta: {
      caracteres: 'Znaki',
      sinEspacios: 'Bez spacji',
      palabras: 'Słowa',
      lineas: 'Wiersze',
      bytes: 'Bajty (UTF-8)',
    },
  },
  lineas: {
    intro: 'Posortuj listę, usuń powtórzone lub puste wiersze i przytnij zbędne spacje.',
    orden: 'Kolejność',
    ordenes: {
      ninguno: 'Bez sortowania',
      az: 'A → Z',
      za: 'Z → A',
      invertir: 'Od końca do początku',
    },
    opciones: {
      quitarDuplicados: 'Usuń powtórzone',
      quitarVacias: 'Usuń puste',
      recortar: 'Przytnij spacje',
      ignorarMayusculas: 'Bez rozróżniania wielkości liter',
    },
    total: (n) => `Wiersze: ${n}`,
    duplicadas: (n) => `Usunięte powtórzone: ${n}`,
    vacias: (n) => `Usunięte puste: ${n}`,
  },
  html: {
    intro:
      'Zamień znaki specjalne na encje HTML, aby wyświetlały się na stronie bez zmian, albo zrób odwrotnie.',
    modo: 'Działanie',
    modos: { codificar: 'Koduj', decodificar: 'Dekoduj' },
    todo: 'Koduj też znaki diakrytyczne i symbole (dla plików, które nie są w UTF-8)',
    desconocidas: (lista) => `Te encje nie są znane i zostały bez zmian: ${lista}.`,
  },
  bases: {
    intro:
      'Wpisz liczbę całkowitą i zobacz ją w systemie dziesiętnym, szesnastkowym, dwójkowym i ósemkowym.',
    numero: 'Liczba',
    marcador: 'Na przykład: 255 lub 0xFF',
    base: 'Zapisana w systemie',
    nombres: {
      decimal: 'Dziesiętny',
      hexadecimal: 'Szesnastkowy',
      binario: 'Dwójkowy',
      octal: 'Ósemkowy',
    },
    prefijo: (base) => `Ze względu na przedrostek odczytano jako: ${base}.`,
    bits: (n) => `Liczba bitów: ${n}.`,
    errores: {
      digitos: (base) => `Niektóre znaki nie są poprawnymi cyframi (system: ${base}).`,
      largo: 'Liczba jest za długa.',
    },
  },
};

const ru: TextosTexto = {
  tarjeta: {
    nombre: 'Текст',
    descripcion:
      'Регистр и стили имён, подсчёт, сортировка строк, HTML-сущности, системы счисления, списки и NIT.',
  },
  lista: {
    texto: {
      nombre: 'Текст: регистр и подсчёт',
      descripcion:
        'Перевести в верхний регистр, camelCase, snake_case или slug и посчитать слова и символы.',
    },
    lineasTexto: {
      nombre: 'Сортировка строк',
      descripcion: 'Отсортировать список и убрать повторяющиеся или пустые строки.',
    },
    entidadesHtml: {
      nombre: 'HTML-сущности',
      descripcion: 'Кодировать и декодировать специальные символы HTML.',
    },
    basesNumericas: {
      nombre: 'Системы счисления',
      descripcion: 'Число в десятичной, шестнадцатеричной, двоичной и восьмеричной системе.',
    },
  },
  pestanas: {
    texto: 'Формат',
    lineasTexto: 'Строки',
    entidadesHtml: 'HTML',
    basesNumericas: 'Системы',
    listaComas: 'Список ↔ запятые',
    nit: 'NIT',
  },
  claves: {
    texto: 'заглавные строчные подсчёт слова символы',
    lineasTexto: 'сортировка дубликаты повторы очистка алфавит',
    entidadesHtml: 'экранирование кодировать декодировать спецсимволы',
    basesNumericas: 'двоичная шестнадцатеричная восьмеричная десятичная перевод',
  },
  entrada: 'Текст',
  marcador: 'Введите или вставьте сюда текст',
  salida: 'Результат',
  sinResultado: 'Результат появится здесь',
  largo: 'Текст слишком длинный, чтобы обработать его здесь (больше 1 МБ).',
  formato: {
    intro: 'Измените регистр или стиль имени и посмотрите, какой длины текст.',
    ejemplo: 'Имя этого пользователя',
    estilo: 'Преобразовать в',
    estilos: {
      mayusculas: 'ЗАГЛАВНЫЕ',
      minusculas: 'строчные',
      titulo: 'Каждое Слово',
      oracion: 'Как в предложении',
      slug: 'slug для URL',
    },
    cuenta: {
      caracteres: 'Символы',
      sinEspacios: 'Без пробелов',
      palabras: 'Слова',
      lineas: 'Строки',
      bytes: 'Байты (UTF-8)',
    },
  },
  lineas: {
    intro: 'Отсортируйте список, уберите повторяющиеся или пустые строки и лишние пробелы.',
    orden: 'Порядок',
    ordenes: {
      ninguno: 'Без сортировки',
      az: 'A → Z',
      za: 'Z → A',
      invertir: 'С конца в начало',
    },
    opciones: {
      quitarDuplicados: 'Убрать повторы',
      quitarVacias: 'Убрать пустые',
      recortar: 'Обрезать пробелы',
      ignorarMayusculas: 'Не различать регистр',
    },
    total: (n) => `Строк: ${n}`,
    duplicadas: (n) => `Убрано повторов: ${n}`,
    vacias: (n) => `Убрано пустых: ${n}`,
  },
  html: {
    intro:
      'Превратите специальные символы в HTML-сущности, чтобы они отображались на странице как есть, или сделайте наоборот.',
    modo: 'Действие',
    modos: { codificar: 'Кодировать', decodificar: 'Декодировать' },
    todo: 'Кодировать также буквы с диакритикой и символы (для файлов не в UTF-8)',
    desconocidas: (lista) => `Эти сущности неизвестны и оставлены как есть: ${lista}.`,
  },
  bases: {
    intro:
      'Введите целое число и посмотрите его в десятичной, шестнадцатеричной, двоичной и восьмеричной системе.',
    numero: 'Число',
    marcador: 'Например: 255 или 0xFF',
    base: 'Записано в системе',
    nombres: {
      decimal: 'Десятичная',
      hexadecimal: 'Шестнадцатеричная',
      binario: 'Двоичная',
      octal: 'Восьмеричная',
    },
    prefijo: (base) => `Из-за префикса прочитано как: ${base}.`,
    bits: (n) => `Занимает бит: ${n}.`,
    errores: {
      digitos: (base) => `Некоторые символы не являются допустимыми цифрами (система: ${base}).`,
      largo: 'Число слишком длинное.',
    },
  },
};

const tr: TextosTexto = {
  tarjeta: {
    nombre: 'Metin',
    descripcion:
      'Büyük/küçük harf ve adlandırma biçimleri, sayma, satır sıralama, HTML varlıkları, sayı tabanları, listeler ve NIT.',
  },
  lista: {
    texto: {
      nombre: 'Metin: harf biçimi ve sayma',
      descripcion:
        'Büyük harfe, camelCase, snake_case veya slug biçimine çevirin; sözcük ve karakter sayın.',
    },
    lineasTexto: {
      nombre: 'Satırları sırala',
      descripcion: 'Bir listeyi sıralayın, yinelenen veya boş satırları kaldırın.',
    },
    entidadesHtml: {
      nombre: 'HTML varlıkları',
      descripcion: 'HTML özel karakterlerini kodlayın ve çözün.',
    },
    basesNumericas: {
      nombre: 'Sayı tabanları',
      descripcion: 'Bir sayının onluk, onaltılık, ikilik ve sekizlik karşılığı.',
    },
  },
  pestanas: {
    texto: 'Biçim',
    lineasTexto: 'Satırlar',
    entidadesHtml: 'HTML',
    basesNumericas: 'Tabanlar',
    listaComas: 'Liste ↔ virgül',
    nit: 'NIT',
  },
  claves: {
    texto: 'büyük küçük sayma sözcük karakter',
    lineasTexto: 'sıralama yinelenen tekrar temizleme alfabetik',
    entidadesHtml: 'kaçış kodlama çözme simgeler',
    basesNumericas: 'ikilik onaltılık sekizlik onluk dönüştürme',
  },
  entrada: 'Metin',
  marcador: 'Metninizi buraya yazın veya yapıştırın',
  salida: 'Sonuç',
  sinResultado: 'Sonuç burada görünecek',
  largo: 'Metin burada işlenemeyecek kadar uzun (1 MB üzeri).',
  formato: {
    intro: 'Harf biçimini veya adlandırma biçimini değiştirin ve metnin uzunluğunu görün.',
    ejemplo: 'Bu hesabın adı',
    estilo: 'Şuna çevir',
    estilos: {
      mayusculas: 'BÜYÜK HARF',
      minusculas: 'küçük harf',
      titulo: 'Her Sözcük Büyük',
      oracion: 'Cümle düzeni',
      slug: 'URL için slug',
    },
    cuenta: {
      caracteres: 'Karakter',
      sinEspacios: 'Boşluksuz',
      palabras: 'Sözcük',
      lineas: 'Satır',
      bytes: 'Bayt (UTF-8)',
    },
  },
  lineas: {
    intro:
      'Bir listeyi sıralayın, yinelenen veya boş satırları kaldırın ve fazla boşlukları kırpın.',
    orden: 'Sıra',
    ordenes: {
      ninguno: 'Sıralama yok',
      az: 'A → Z',
      za: 'Z → A',
      invertir: 'Sondan başa',
    },
    opciones: {
      quitarDuplicados: 'Yinelenenleri kaldır',
      quitarVacias: 'Boşları kaldır',
      recortar: 'Boşlukları kırp',
      ignorarMayusculas: 'Büyük/küçük harf ayırma',
    },
    total: (n) => `${n} satır`,
    duplicadas: (n) => `${n} yinelenen satır kaldırıldı`,
    vacias: (n) => `${n} boş satır kaldırıldı`,
  },
  html: {
    intro:
      'Özel karakterleri HTML varlıklarına çevirerek sayfada olduğu gibi gösterin veya tersini yapın.',
    modo: 'İşlem',
    modos: { codificar: 'Kodla', decodificar: 'Çöz' },
    todo: 'Aksanlı harfleri ve simgeleri de kodla (UTF-8 olmayan dosyalar için)',
    desconocidas: (lista) => `Şu varlıklar bilinmiyor ve olduğu gibi bırakıldı: ${lista}.`,
  },
  bases: {
    intro: 'Bir tam sayı yazın; onluk, onaltılık, ikilik ve sekizlik karşılığını görün.',
    numero: 'Sayı',
    marcador: 'Örnek: 255 veya 0xFF',
    base: 'Yazıldığı taban',
    nombres: { decimal: 'Onluk', hexadecimal: 'Onaltılık', binario: 'İkilik', octal: 'Sekizlik' },
    prefijo: (base) => `Ön eki nedeniyle şu tabanda okundu: ${base}.`,
    bits: (n) => `${n} bit yer kaplar.`,
    errores: {
      digitos: (base) => `Bazı karakterler geçerli rakam değil (taban: ${base}).`,
      largo: 'Sayı çok uzun.',
    },
  },
};

const uk: TextosTexto = {
  tarjeta: {
    nombre: 'Текст',
    descripcion:
      'Регістр і стилі імен, підрахунок, сортування рядків, HTML-сутності, системи числення, списки та NIT.',
  },
  lista: {
    texto: {
      nombre: 'Текст: регістр і підрахунок',
      descripcion:
        'Перевести у верхній регістр, camelCase, snake_case або slug і порахувати слова та символи.',
    },
    lineasTexto: {
      nombre: 'Сортування рядків',
      descripcion: 'Відсортувати список і прибрати повторювані або порожні рядки.',
    },
    entidadesHtml: {
      nombre: 'HTML-сутності',
      descripcion: 'Кодувати й декодувати спеціальні символи HTML.',
    },
    basesNumericas: {
      nombre: 'Системи числення',
      descripcion: 'Число в десятковій, шістнадцятковій, двійковій і вісімковій системі.',
    },
  },
  pestanas: {
    texto: 'Формат',
    lineasTexto: 'Рядки',
    entidadesHtml: 'HTML',
    basesNumericas: 'Системи',
    listaComas: 'Список ↔ коми',
    nit: 'NIT',
  },
  claves: {
    texto: 'великі малі підрахунок слова символи',
    lineasTexto: 'сортування дублікати повтори очищення абетка',
    entidadesHtml: 'екранування кодувати декодувати спецсимволи',
    basesNumericas: 'двійкова шістнадцяткова вісімкова десяткова переведення',
  },
  entrada: 'Текст',
  marcador: 'Введіть або вставте сюди текст',
  salida: 'Результат',
  sinResultado: 'Результат з’явиться тут',
  largo: 'Текст задовгий, щоб обробити його тут (понад 1 МБ).',
  formato: {
    intro: 'Змініть регістр або стиль імені й подивіться, якої довжини текст.',
    ejemplo: 'Ім’я цього користувача',
    estilo: 'Перетворити на',
    estilos: {
      mayusculas: 'ВЕЛИКІ ЛІТЕРИ',
      minusculas: 'малі літери',
      titulo: 'Кожне Слово',
      oracion: 'Як у реченні',
      slug: 'slug для URL',
    },
    cuenta: {
      caracteres: 'Символи',
      sinEspacios: 'Без пробілів',
      palabras: 'Слова',
      lineas: 'Рядки',
      bytes: 'Байти (UTF-8)',
    },
  },
  lineas: {
    intro: 'Відсортуйте список, приберіть повторювані або порожні рядки та зайві пробіли.',
    orden: 'Порядок',
    ordenes: {
      ninguno: 'Без сортування',
      az: 'A → Z',
      za: 'Z → A',
      invertir: 'З кінця до початку',
    },
    opciones: {
      quitarDuplicados: 'Прибрати повтори',
      quitarVacias: 'Прибрати порожні',
      recortar: 'Обрізати пробіли',
      ignorarMayusculas: 'Не розрізняти регістр',
    },
    total: (n) => `Рядків: ${n}`,
    duplicadas: (n) => `Прибрано повторів: ${n}`,
    vacias: (n) => `Прибрано порожніх: ${n}`,
  },
  html: {
    intro:
      'Перетворіть спеціальні символи на HTML-сутності, щоб вони показувалися на сторінці як є, або зробіть навпаки.',
    modo: 'Дія',
    modos: { codificar: 'Кодувати', decodificar: 'Декодувати' },
    todo: 'Кодувати також літери з діакритикою та символи (для файлів не в UTF-8)',
    desconocidas: (lista) => `Ці сутності невідомі й залишені як є: ${lista}.`,
  },
  bases: {
    intro:
      'Введіть ціле число й подивіться його в десятковій, шістнадцятковій, двійковій і вісімковій системі.',
    numero: 'Число',
    marcador: 'Наприклад: 255 або 0xFF',
    base: 'Записано в системі',
    nombres: {
      decimal: 'Десяткова',
      hexadecimal: 'Шістнадцяткова',
      binario: 'Двійкова',
      octal: 'Вісімкова',
    },
    prefijo: (base) => `Через префікс прочитано як: ${base}.`,
    bits: (n) => `Займає бітів: ${n}.`,
    errores: {
      digitos: (base) => `Деякі символи не є допустимими цифрами (система: ${base}).`,
      largo: 'Число задовге.',
    },
  },
};

const zh: TextosTexto = {
  tarjeta: {
    nombre: '文本',
    descripcion: '大小写与命名风格、字数统计、行排序、HTML 实体、进制转换、列表和 NIT。',
  },
  lista: {
    texto: {
      nombre: '文本：大小写与统计',
      descripcion: '转换为大写、camelCase、snake_case 或 slug，并统计单词和字符数。',
    },
    lineasTexto: {
      nombre: '行排序',
      descripcion: '对列表排序，并删除重复行或空行。',
    },
    entidadesHtml: {
      nombre: 'HTML 实体',
      descripcion: '对 HTML 特殊字符进行编码和解码。',
    },
    basesNumericas: {
      nombre: '进制转换',
      descripcion: '用十进制、十六进制、二进制和八进制查看同一个数。',
    },
  },
  pestanas: {
    texto: '格式',
    lineasTexto: '行',
    entidadesHtml: 'HTML',
    basesNumericas: '进制',
    listaComas: '列表 ↔ 逗号',
    nit: 'NIT',
  },
  claves: {
    texto: '大写 小写 统计 单词 字符',
    lineasTexto: '排序 重复 去重 清理 字母顺序',
    entidadesHtml: '转义 编码 解码 符号',
    basesNumericas: '二进制 十六进制 八进制 十进制 转换',
  },
  entrada: '文本',
  marcador: '在此输入或粘贴文本',
  salida: '结果',
  sinResultado: '结果会显示在这里',
  largo: '文本太长，无法在此处理（超过 1 MB）。',
  formato: {
    intro: '更改大小写或命名风格，并查看文本的长度。',
    ejemplo: 'The name of the user',
    estilo: '转换为',
    estilos: {
      mayusculas: '大写（UPPERCASE）',
      minusculas: '小写（lowercase）',
      titulo: '每个单词首字母大写',
      oracion: '句首字母大写',
      slug: '用于 URL 的 slug',
    },
    cuenta: {
      caracteres: '字符',
      sinEspacios: '不含空格',
      palabras: '单词',
      lineas: '行',
      bytes: '字节（UTF-8）',
    },
  },
  lineas: {
    intro: '对列表排序，删除重复行或空行，并去掉多余的空格。',
    orden: '顺序',
    ordenes: {
      ninguno: '不排序',
      az: 'A → Z',
      za: 'Z → A',
      invertir: '从末尾到开头',
    },
    opciones: {
      quitarDuplicados: '删除重复行',
      quitarVacias: '删除空行',
      recortar: '去掉首尾空格',
      ignorarMayusculas: '不区分大小写',
    },
    total: (n) => `${n} 行`,
    duplicadas: (n) => `已删除 ${n} 个重复行`,
    vacias: (n) => `已删除 ${n} 个空行`,
  },
  html: {
    intro: '把特殊字符转换为 HTML 实体，让它们在页面上原样显示，或者反向转换。',
    modo: '操作',
    modos: { codificar: '编码', decodificar: '解码' },
    todo: '同时编码带重音的字母和符号（用于非 UTF-8 的文件）',
    desconocidas: (lista) => `以下实体无法识别，已保持原样：${lista}。`,
  },
  bases: {
    intro: '输入一个整数，即可查看它的十进制、十六进制、二进制和八进制。',
    numero: '数字',
    marcador: '例如：255 或 0xFF',
    base: '输入所用的进制',
    nombres: { decimal: '十进制', hexadecimal: '十六进制', binario: '二进制', octal: '八进制' },
    prefijo: (base) => `因为带有前缀，已按${base}读取。`,
    bits: (n) => `占用 ${n} 位。`,
    errores: {
      digitos: (base) => `有些字符不是有效的${base}数字。`,
      largo: '数字太长。',
    },
  },
};

export const textosTexto = { es, en, fr, pt, de, hi, id, it, ja, ko, nl, pl, ru, tr, uk, zh };
