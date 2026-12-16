/**
 * Textos de la herramienta Colores (P8), en los 16 idiomas. `es` es la forma de referencia.
 */
const es = {
  tarjeta: {
    nombre: 'Colores',
    descripcion: 'Pasar un color de un formato a otro, medir el contraste y armar una paleta.',
  },
  claves: 'color contraste paleta accesibilidad cuentagotas',
  intro:
    'Escriba un color como HEX, RGB, HSL u OKLCH. Verá sus otros formatos, si el texto se lee bien sobre el fondo y una paleta que combina.',
  texto: 'Color del texto',
  fondo: 'Color del fondo',
  marcador: 'Por ejemplo: #2563EB',
  selector: (campo: string) => `${campo}: elegir con el selector`,
  cuentagotas: 'Tomar de la pantalla',
  cuentagotasAyuda: 'Haga clic en cualquier punto de la pantalla para tomar su color. Esc cancela.',
  intercambiar: 'Intercambiar texto y fondo',
  errorColor:
    'No se reconoce este color. Pruebe con #2563EB, rgb(37, 99, 235), hsl(221, 83%, 53%) u oklch(55% 0.21 263).',
  alfa: 'La transparencia no se tiene en cuenta: se usa el color opaco.',
  fueraDeGama: 'La pantalla no puede mostrar ese color: se usa el más parecido.',
  formatos: 'Formatos',
  copiarValor: (valor: string) => `Copiar ${valor}`,
  contraste: 'Contraste',
  niveles: {
    aaNormal: 'AA · texto normal',
    aaGrande: 'AA · texto grande',
    aaaNormal: 'AAA · texto normal',
    aaaGrande: 'AAA · texto grande',
  },
  cumple: 'Cumple',
  noCumple: 'No cumple',
  nivelesAyuda:
    'AA es el mínimo recomendado para que casi todo el mundo pueda leer. «Texto grande» es el de 24 px en adelante, o de 19 px si va en negrita.',
  ejemplo: 'Así se ve',
  muestraTitulo: 'Un título grande',
  muestraParrafo: 'Un párrafo de texto normal, del tamaño que se usa para leer.',
  muestraBoton: 'Botón',
  sugerencia: (nivel: string, color: string, razon: string) =>
    `Para cumplir ${nivel}, el color más parecido es ${color} (contraste ${razon}).`,
  usarSugerencia: 'Usar este color',
  sinSugerencia: 'Con este fondo, ningún color de texto llega a AAA.',
  paleta: 'Paleta del color del texto',
  tonos: 'Escala de tonos',
  combinaciones: {
    complementario: 'Complementario',
    analogo: 'Análogos',
    triada: 'Tríada',
  },
  paletaAyuda: 'Haga clic en una muestra para copiar su código.',
  vacio: 'Escriba los dos colores para medir el contraste.',
  privacidad: 'Todo se calcula en este equipo.',
};

export type TextosColores = typeof es;

const en: TextosColores = {
  tarjeta: {
    nombre: 'Colors',
    descripcion: 'Convert a color between formats, measure contrast and build a palette.',
  },
  claves: 'color contrast palette accessibility eyedropper',
  intro:
    'Type a color as HEX, RGB, HSL or OKLCH. You will see its other formats, whether the text reads well on the background, and a matching palette.',
  texto: 'Text color',
  fondo: 'Background color',
  marcador: 'For example: #2563EB',
  selector: (campo) => `${campo}: choose with the picker`,
  cuentagotas: 'Pick from the screen',
  cuentagotasAyuda: 'Click anywhere on the screen to take its color. Esc cancels.',
  intercambiar: 'Swap text and background',
  errorColor:
    'This color is not recognized. Try #2563EB, rgb(37, 99, 235), hsl(221, 83%, 53%) or oklch(55% 0.21 263).',
  alfa: 'Transparency is not taken into account: the opaque color is used.',
  fueraDeGama: 'The screen cannot show that color: the closest one is used.',
  formatos: 'Formats',
  copiarValor: (valor) => `Copy ${valor}`,
  contraste: 'Contrast',
  niveles: {
    aaNormal: 'AA · normal text',
    aaGrande: 'AA · large text',
    aaaNormal: 'AAA · normal text',
    aaaGrande: 'AAA · large text',
  },
  cumple: 'Passes',
  noCumple: 'Fails',
  nivelesAyuda:
    'AA is the recommended minimum so that almost everyone can read. “Large text” means 24 px or more, or 19 px if it is bold.',
  ejemplo: 'How it looks',
  muestraTitulo: 'A large heading',
  muestraParrafo: 'A paragraph of normal text, at the size used for reading.',
  muestraBoton: 'Button',
  sugerencia: (nivel, color, razon) =>
    `To pass ${nivel}, the closest color is ${color} (contrast ${razon}).`,
  usarSugerencia: 'Use this color',
  sinSugerencia: 'With this background, no text color reaches AAA.',
  paleta: 'Palette of the text color',
  tonos: 'Shade scale',
  combinaciones: {
    complementario: 'Complementary',
    analogo: 'Analogous',
    triada: 'Triad',
  },
  paletaAyuda: 'Click a swatch to copy its code.',
  vacio: 'Type both colors to measure the contrast.',
  privacidad: 'Everything is worked out on this computer.',
};

const fr: TextosColores = {
  tarjeta: {
    nombre: 'Couleurs',
    descripcion:
      'Convertir une couleur d’un format à l’autre, mesurer le contraste et composer une palette.',
  },
  claves: 'couleur contraste palette accessibilité pipette',
  intro:
    'Saisissez une couleur en HEX, RGB, HSL ou OKLCH. Vous verrez ses autres formats, si le texte se lit bien sur le fond et une palette assortie.',
  texto: 'Couleur du texte',
  fondo: 'Couleur du fond',
  marcador: 'Par exemple : #2563EB',
  selector: (campo) => `${campo} : choisir avec le sélecteur`,
  cuentagotas: 'Prélever à l’écran',
  cuentagotasAyuda:
    'Cliquez n’importe où sur l’écran pour prélever sa couleur. Échap pour annuler.',
  intercambiar: 'Échanger texte et fond',
  errorColor:
    'Cette couleur n’est pas reconnue. Essayez #2563EB, rgb(37, 99, 235), hsl(221, 83%, 53%) ou oklch(55% 0.21 263).',
  alfa: 'La transparence n’est pas prise en compte : la couleur opaque est utilisée.',
  fueraDeGama: 'L’écran ne peut pas afficher cette couleur : la plus proche est utilisée.',
  formatos: 'Formats',
  copiarValor: (valor) => `Copier ${valor}`,
  contraste: 'Contraste',
  niveles: {
    aaNormal: 'AA · texte normal',
    aaGrande: 'AA · grand texte',
    aaaNormal: 'AAA · texte normal',
    aaaGrande: 'AAA · grand texte',
  },
  cumple: 'Conforme',
  noCumple: 'Non conforme',
  nivelesAyuda:
    'AA est le minimum recommandé pour que presque tout le monde puisse lire. Un « grand texte » fait 24 px ou plus, ou 19 px s’il est en gras.',
  ejemplo: 'Aperçu',
  muestraTitulo: 'Un grand titre',
  muestraParrafo: 'Un paragraphe de texte normal, à la taille utilisée pour lire.',
  muestraBoton: 'Bouton',
  sugerencia: (nivel, color, razon) =>
    `Pour respecter ${nivel}, la couleur la plus proche est ${color} (contraste ${razon}).`,
  usarSugerencia: 'Utiliser cette couleur',
  sinSugerencia: 'Avec ce fond, aucune couleur de texte n’atteint AAA.',
  paleta: 'Palette de la couleur du texte',
  tonos: 'Gamme de tons',
  combinaciones: {
    complementario: 'Complémentaire',
    analogo: 'Analogues',
    triada: 'Triade',
  },
  paletaAyuda: 'Cliquez sur un échantillon pour copier son code.',
  vacio: 'Saisissez les deux couleurs pour mesurer le contraste.',
  privacidad: 'Tout est calculé sur cet ordinateur.',
};

const pt: TextosColores = {
  tarjeta: {
    nombre: 'Cores',
    descripcion: 'Converter uma cor entre formatos, medir o contraste e montar uma paleta.',
  },
  claves: 'cor contraste paleta acessibilidade conta-gotas',
  intro:
    'Escreva uma cor em HEX, RGB, HSL ou OKLCH. Você verá os outros formatos, se o texto fica legível sobre o fundo e uma paleta que combina.',
  texto: 'Cor do texto',
  fondo: 'Cor do fundo',
  marcador: 'Por exemplo: #2563EB',
  selector: (campo) => `${campo}: escolher com o seletor`,
  cuentagotas: 'Capturar da tela',
  cuentagotasAyuda: 'Clique em qualquer ponto da tela para capturar a cor. Esc cancela.',
  intercambiar: 'Trocar texto e fundo',
  errorColor:
    'Esta cor não foi reconhecida. Tente #2563EB, rgb(37, 99, 235), hsl(221, 83%, 53%) ou oklch(55% 0.21 263).',
  alfa: 'A transparência não é levada em conta: usa-se a cor opaca.',
  fueraDeGama: 'A tela não consegue exibir essa cor: usa-se a mais parecida.',
  formatos: 'Formatos',
  copiarValor: (valor) => `Copiar ${valor}`,
  contraste: 'Contraste',
  niveles: {
    aaNormal: 'AA · texto normal',
    aaGrande: 'AA · texto grande',
    aaaNormal: 'AAA · texto normal',
    aaaGrande: 'AAA · texto grande',
  },
  cumple: 'Atende',
  noCumple: 'Não atende',
  nivelesAyuda:
    'AA é o mínimo recomendado para que quase todos consigam ler. “Texto grande” é o de 24 px ou mais, ou de 19 px quando está em negrito.',
  ejemplo: 'Como fica',
  muestraTitulo: 'Um título grande',
  muestraParrafo: 'Um parágrafo de texto normal, no tamanho usado para leitura.',
  muestraBoton: 'Botão',
  sugerencia: (nivel, color, razon) =>
    `Para atender a ${nivel}, a cor mais parecida é ${color} (contraste ${razon}).`,
  usarSugerencia: 'Usar esta cor',
  sinSugerencia: 'Com este fundo, nenhuma cor de texto chega a AAA.',
  paleta: 'Paleta da cor do texto',
  tonos: 'Escala de tons',
  combinaciones: {
    complementario: 'Complementar',
    analogo: 'Análogas',
    triada: 'Tríade',
  },
  paletaAyuda: 'Clique em uma amostra para copiar o código.',
  vacio: 'Escreva as duas cores para medir o contraste.',
  privacidad: 'Tudo é calculado neste computador.',
};

const de: TextosColores = {
  tarjeta: {
    nombre: 'Farben',
    descripcion: 'Eine Farbe zwischen Formaten umrechnen, Kontrast messen und eine Palette bilden.',
  },
  claves: 'farbe kontrast palette barrierefreiheit pipette',
  intro:
    'Geben Sie eine Farbe als HEX, RGB, HSL oder OKLCH ein. Sie sehen die anderen Formate, ob der Text auf dem Hintergrund gut lesbar ist, und eine passende Palette.',
  texto: 'Textfarbe',
  fondo: 'Hintergrundfarbe',
  marcador: 'Zum Beispiel: #2563EB',
  selector: (campo) => `${campo}: mit dem Farbwähler auswählen`,
  cuentagotas: 'Vom Bildschirm aufnehmen',
  cuentagotasAyuda:
    'Klicken Sie auf eine beliebige Stelle des Bildschirms, um deren Farbe aufzunehmen. Esc bricht ab.',
  intercambiar: 'Text und Hintergrund tauschen',
  errorColor:
    'Diese Farbe wird nicht erkannt. Versuchen Sie #2563EB, rgb(37, 99, 235), hsl(221, 83%, 53%) oder oklch(55% 0.21 263).',
  alfa: 'Die Transparenz wird nicht berücksichtigt: Es wird die deckende Farbe verwendet.',
  fueraDeGama:
    'Der Bildschirm kann diese Farbe nicht darstellen: Es wird die ähnlichste verwendet.',
  formatos: 'Formate',
  copiarValor: (valor) => `${valor} kopieren`,
  contraste: 'Kontrast',
  niveles: {
    aaNormal: 'AA · normaler Text',
    aaGrande: 'AA · großer Text',
    aaaNormal: 'AAA · normaler Text',
    aaaGrande: 'AAA · großer Text',
  },
  cumple: 'Erfüllt',
  noCumple: 'Nicht erfüllt',
  nivelesAyuda:
    'AA ist das empfohlene Minimum, damit fast alle den Text lesen können. „Großer Text“ beginnt bei 24 px, in Fettschrift bei 19 px.',
  ejemplo: 'So sieht es aus',
  muestraTitulo: 'Eine große Überschrift',
  muestraParrafo: 'Ein Absatz in normaler Schrift, in der Größe, in der man liest.',
  muestraBoton: 'Schaltfläche',
  sugerencia: (nivel, color, razon) =>
    `Um ${nivel} zu erfüllen, ist ${color} die ähnlichste Farbe (Kontrast ${razon}).`,
  usarSugerencia: 'Diese Farbe verwenden',
  sinSugerencia: 'Mit diesem Hintergrund erreicht keine Textfarbe AAA.',
  paleta: 'Palette der Textfarbe',
  tonos: 'Tonwertskala',
  combinaciones: {
    complementario: 'Komplementär',
    analogo: 'Analog',
    triada: 'Triade',
  },
  paletaAyuda: 'Klicken Sie auf ein Farbfeld, um seinen Code zu kopieren.',
  vacio: 'Geben Sie beide Farben ein, um den Kontrast zu messen.',
  privacidad: 'Alles wird auf diesem Computer berechnet.',
};

const hi: TextosColores = {
  tarjeta: {
    nombre: 'रंग',
    descripcion: 'रंग को एक फ़ॉर्मैट से दूसरे में बदलें, कंट्रास्ट नापें और पैलेट बनाएँ।',
  },
  claves: 'रंग कंट्रास्ट पैलेट सुलभता आईड्रॉपर',
  intro:
    'कोई रंग HEX, RGB, HSL या OKLCH में लिखें। आपको उसके दूसरे फ़ॉर्मैट दिखेंगे, यह भी कि पृष्ठभूमि पर टेक्स्ट ठीक से पढ़ा जाता है या नहीं, और उससे मेल खाता पैलेट।',
  texto: 'टेक्स्ट का रंग',
  fondo: 'पृष्ठभूमि का रंग',
  marcador: 'उदाहरण: #2563EB',
  selector: (campo) => `${campo}: चयनकर्ता से चुनें`,
  cuentagotas: 'स्क्रीन से लें',
  cuentagotasAyuda: 'स्क्रीन पर कहीं भी क्लिक करके वहाँ का रंग लें। Esc से रद्द होता है।',
  intercambiar: 'टेक्स्ट और पृष्ठभूमि की अदला-बदली',
  errorColor:
    'यह रंग पहचाना नहीं गया। #2563EB, rgb(37, 99, 235), hsl(221, 83%, 53%) या oklch(55% 0.21 263) आज़माएँ।',
  alfa: 'पारदर्शिता को नहीं गिना जाता: अपारदर्शी रंग इस्तेमाल होता है।',
  fueraDeGama: 'स्क्रीन यह रंग नहीं दिखा सकती: सबसे मिलता-जुलता रंग इस्तेमाल होता है।',
  formatos: 'फ़ॉर्मैट',
  copiarValor: (valor) => `${valor} कॉपी करें`,
  contraste: 'कंट्रास्ट',
  niveles: {
    aaNormal: 'AA · सामान्य टेक्स्ट',
    aaGrande: 'AA · बड़ा टेक्स्ट',
    aaaNormal: 'AAA · सामान्य टेक्स्ट',
    aaaGrande: 'AAA · बड़ा टेक्स्ट',
  },
  cumple: 'पास',
  noCumple: 'फ़ेल',
  nivelesAyuda:
    'AA वह न्यूनतम स्तर है जिससे लगभग हर कोई पढ़ सके। “बड़ा टेक्स्ट” 24 px या उससे बड़ा होता है, या बोल्ड हो तो 19 px।',
  ejemplo: 'ऐसा दिखता है',
  muestraTitulo: 'एक बड़ा शीर्षक',
  muestraParrafo: 'सामान्य टेक्स्ट का एक अनुच्छेद, उसी आकार में जिसमें पढ़ा जाता है।',
  muestraBoton: 'बटन',
  sugerencia: (nivel, color, razon) =>
    `${nivel} पास करने के लिए सबसे मिलता-जुलता रंग ${color} है (कंट्रास्ट ${razon})।`,
  usarSugerencia: 'यह रंग इस्तेमाल करें',
  sinSugerencia: 'इस पृष्ठभूमि पर टेक्स्ट का कोई भी रंग AAA तक नहीं पहुँचता।',
  paleta: 'टेक्स्ट के रंग का पैलेट',
  tonos: 'शेड का क्रम',
  combinaciones: {
    complementario: 'पूरक',
    analogo: 'समीपवर्ती',
    triada: 'त्रिक',
  },
  paletaAyuda: 'किसी नमूने पर क्लिक करके उसका कोड कॉपी करें।',
  vacio: 'कंट्रास्ट नापने के लिए दोनों रंग लिखें।',
  privacidad: 'सब कुछ इसी कंप्यूटर पर गिना जाता है।',
};

const id: TextosColores = {
  tarjeta: {
    nombre: 'Warna',
    descripcion: 'Mengubah warna antarformat, mengukur kontras, dan menyusun palet.',
  },
  claves: 'warna kontras palet aksesibilitas pipet',
  intro:
    'Ketik warna sebagai HEX, RGB, HSL, atau OKLCH. Anda akan melihat format lainnya, apakah teks mudah dibaca di atas latar, dan palet yang serasi.',
  texto: 'Warna teks',
  fondo: 'Warna latar',
  marcador: 'Contoh: #2563EB',
  selector: (campo) => `${campo}: pilih dengan pemilih warna`,
  cuentagotas: 'Ambil dari layar',
  cuentagotasAyuda: 'Klik di mana saja pada layar untuk mengambil warnanya. Esc membatalkan.',
  intercambiar: 'Tukar teks dan latar',
  errorColor:
    'Warna ini tidak dikenali. Coba #2563EB, rgb(37, 99, 235), hsl(221, 83%, 53%), atau oklch(55% 0.21 263).',
  alfa: 'Transparansi tidak diperhitungkan: yang dipakai adalah warna solidnya.',
  fueraDeGama: 'Layar tidak dapat menampilkan warna itu: dipakai warna yang paling mirip.',
  formatos: 'Format',
  copiarValor: (valor) => `Salin ${valor}`,
  contraste: 'Kontras',
  niveles: {
    aaNormal: 'AA · teks normal',
    aaGrande: 'AA · teks besar',
    aaaNormal: 'AAA · teks normal',
    aaaGrande: 'AAA · teks besar',
  },
  cumple: 'Lolos',
  noCumple: 'Tidak lolos',
  nivelesAyuda:
    'AA adalah batas minimum yang disarankan agar hampir semua orang dapat membaca. “Teks besar” berukuran 24 px ke atas, atau 19 px jika tebal.',
  ejemplo: 'Tampilannya',
  muestraTitulo: 'Judul berukuran besar',
  muestraParrafo: 'Satu paragraf teks normal, dengan ukuran yang biasa dipakai untuk membaca.',
  muestraBoton: 'Tombol',
  sugerencia: (nivel, color, razon) =>
    `Agar lolos ${nivel}, warna yang paling mirip adalah ${color} (kontras ${razon}).`,
  usarSugerencia: 'Pakai warna ini',
  sinSugerencia: 'Dengan latar ini, tidak ada warna teks yang mencapai AAA.',
  paleta: 'Palet dari warna teks',
  tonos: 'Skala rona',
  combinaciones: {
    complementario: 'Komplementer',
    analogo: 'Analog',
    triada: 'Triad',
  },
  paletaAyuda: 'Klik sebuah contoh warna untuk menyalin kodenya.',
  vacio: 'Ketik kedua warna untuk mengukur kontras.',
  privacidad: 'Semuanya dihitung di komputer ini.',
};

const it: TextosColores = {
  tarjeta: {
    nombre: 'Colori',
    descripcion: 'Convertire un colore tra formati, misurare il contrasto e comporre una palette.',
  },
  claves: 'colore contrasto tavolozza accessibilità contagocce',
  intro:
    'Scriva un colore come HEX, RGB, HSL o OKLCH. Vedrà gli altri formati, se il testo si legge bene sullo sfondo e una palette abbinata.',
  texto: 'Colore del testo',
  fondo: 'Colore dello sfondo',
  marcador: 'Per esempio: #2563EB',
  selector: (campo) => `${campo}: scegliere con il selettore`,
  cuentagotas: 'Preleva dallo schermo',
  cuentagotasAyuda:
    'Faccia clic in un punto qualsiasi dello schermo per prelevarne il colore. Esc annulla.',
  intercambiar: 'Scambia testo e sfondo',
  errorColor:
    'Questo colore non è riconosciuto. Provi con #2563EB, rgb(37, 99, 235), hsl(221, 83%, 53%) o oklch(55% 0.21 263).',
  alfa: 'La trasparenza non viene considerata: si usa il colore opaco.',
  fueraDeGama: 'Lo schermo non può mostrare quel colore: si usa il più simile.',
  formatos: 'Formati',
  copiarValor: (valor) => `Copia ${valor}`,
  contraste: 'Contrasto',
  niveles: {
    aaNormal: 'AA · testo normale',
    aaGrande: 'AA · testo grande',
    aaaNormal: 'AAA · testo normale',
    aaaGrande: 'AAA · testo grande',
  },
  cumple: 'Conforme',
  noCumple: 'Non conforme',
  nivelesAyuda:
    'AA è il minimo consigliato perché quasi tutti riescano a leggere. Il «testo grande» parte da 24 px, o da 19 px se è in grassetto.',
  ejemplo: 'Come appare',
  muestraTitulo: 'Un titolo grande',
  muestraParrafo: 'Un paragrafo di testo normale, nella dimensione usata per leggere.',
  muestraBoton: 'Pulsante',
  sugerencia: (nivel, color, razon) =>
    `Per rispettare ${nivel}, il colore più simile è ${color} (contrasto ${razon}).`,
  usarSugerencia: 'Usa questo colore',
  sinSugerencia: 'Con questo sfondo nessun colore del testo arriva ad AAA.',
  paleta: 'Palette del colore del testo',
  tonos: 'Scala di toni',
  combinaciones: {
    complementario: 'Complementare',
    analogo: 'Analoghi',
    triada: 'Triade',
  },
  paletaAyuda: 'Faccia clic su un campione per copiarne il codice.',
  vacio: 'Scriva i due colori per misurare il contrasto.',
  privacidad: 'Tutto viene calcolato su questo computer.',
};

const ja: TextosColores = {
  tarjeta: {
    nombre: 'カラー',
    descripcion: '色の形式を変換し、コントラストを測り、パレットを作ります。',
  },
  claves: '色 コントラスト パレット アクセシビリティ スポイト',
  intro:
    '色を HEX、RGB、HSL、OKLCH のいずれかで入力してください。ほかの形式、背景の上で文字が読みやすいかどうか、相性のよいパレットが表示されます。',
  texto: '文字の色',
  fondo: '背景の色',
  marcador: '例: #2563EB',
  selector: (campo) => `${campo}：カラーピッカーで選ぶ`,
  cuentagotas: '画面から取得',
  cuentagotasAyuda:
    '画面上の好きな場所をクリックすると、その色を取得します。Esc でキャンセルします。',
  intercambiar: '文字と背景を入れ替える',
  errorColor:
    'この色は認識できません。#2563EB、rgb(37, 99, 235)、hsl(221, 83%, 53%)、oklch(55% 0.21 263) のように入力してください。',
  alfa: '透明度は考慮されません。不透明な色として扱います。',
  fueraDeGama: 'この色は画面に表示できないため、最も近い色を使います。',
  formatos: '形式',
  copiarValor: (valor) => `${valor} をコピー`,
  contraste: 'コントラスト',
  niveles: {
    aaNormal: 'AA・通常の文字',
    aaGrande: 'AA・大きな文字',
    aaaNormal: 'AAA・通常の文字',
    aaaGrande: 'AAA・大きな文字',
  },
  cumple: '適合',
  noCumple: '不適合',
  nivelesAyuda:
    'AA は、ほとんどの人が読めるようにするための推奨される最低基準です。「大きな文字」は 24 px 以上、太字の場合は 19 px 以上です。',
  ejemplo: '表示例',
  muestraTitulo: '大きな見出し',
  muestraParrafo: '読むときに使う大きさの、通常の文字の段落です。',
  muestraBoton: 'ボタン',
  sugerencia: (nivel, color, razon) =>
    `${nivel} に適合する最も近い色は ${color} です（コントラスト ${razon}）。`,
  usarSugerencia: 'この色を使う',
  sinSugerencia: 'この背景では、どの文字色も AAA に届きません。',
  paleta: '文字の色のパレット',
  tonos: '明暗のスケール',
  combinaciones: {
    complementario: '補色',
    analogo: '類似色',
    triada: 'トライアド',
  },
  paletaAyuda: '色見本をクリックするとコードをコピーします。',
  vacio: 'コントラストを測るには、2 つの色を入力してください。',
  privacidad: 'すべてこのコンピューター上で計算されます。',
};

const ko: TextosColores = {
  tarjeta: {
    nombre: '색상',
    descripcion: '색상 형식을 변환하고, 대비를 측정하고, 팔레트를 만듭니다.',
  },
  claves: '색상 대비 팔레트 접근성 스포이트',
  intro:
    '색상을 HEX, RGB, HSL 또는 OKLCH로 입력하세요. 다른 형식, 배경 위에서 글자가 잘 읽히는지, 어울리는 팔레트를 볼 수 있습니다.',
  texto: '글자 색',
  fondo: '배경 색',
  marcador: '예: #2563EB',
  selector: (campo) => `${campo}: 선택기로 고르기`,
  cuentagotas: '화면에서 가져오기',
  cuentagotasAyuda: '화면의 아무 곳이나 클릭하면 그 색을 가져옵니다. Esc로 취소합니다.',
  intercambiar: '글자와 배경 바꾸기',
  errorColor:
    '이 색상을 인식할 수 없습니다. #2563EB, rgb(37, 99, 235), hsl(221, 83%, 53%) 또는 oklch(55% 0.21 263)처럼 입력해 보세요.',
  alfa: '투명도는 반영하지 않습니다. 불투명한 색으로 계산합니다.',
  fueraDeGama: '화면에 표시할 수 없는 색이라 가장 비슷한 색을 사용합니다.',
  formatos: '형식',
  copiarValor: (valor) => `${valor} 복사`,
  contraste: '대비',
  niveles: {
    aaNormal: 'AA · 일반 글자',
    aaGrande: 'AA · 큰 글자',
    aaaNormal: 'AAA · 일반 글자',
    aaaGrande: 'AAA · 큰 글자',
  },
  cumple: '충족',
  noCumple: '미충족',
  nivelesAyuda:
    'AA는 거의 모든 사람이 읽을 수 있도록 권장되는 최소 기준입니다. “큰 글자”는 24 px 이상이거나, 굵은 글씨라면 19 px 이상입니다.',
  ejemplo: '미리 보기',
  muestraTitulo: '큰 제목',
  muestraParrafo: '읽을 때 쓰는 크기의 일반 글자 문단입니다.',
  muestraBoton: '버튼',
  sugerencia: (nivel, color, razon) =>
    `${nivel}을(를) 충족하는 가장 비슷한 색은 ${color}입니다(대비 ${razon}).`,
  usarSugerencia: '이 색 사용',
  sinSugerencia: '이 배경에서는 어떤 글자 색도 AAA에 도달하지 못합니다.',
  paleta: '글자 색의 팔레트',
  tonos: '명암 단계',
  combinaciones: {
    complementario: '보색',
    analogo: '유사색',
    triada: '삼각 배색',
  },
  paletaAyuda: '색 견본을 클릭하면 코드가 복사됩니다.',
  vacio: '대비를 측정하려면 두 색상을 모두 입력하세요.',
  privacidad: '모든 계산은 이 컴퓨터에서 이루어집니다.',
};

const nl: TextosColores = {
  tarjeta: {
    nombre: 'Kleuren',
    descripcion: 'Een kleur omzetten tussen formaten, contrast meten en een palet samenstellen.',
  },
  claves: 'kleur contrast palet toegankelijkheid pipet',
  intro:
    'Typ een kleur als HEX, RGB, HSL of OKLCH. U ziet de andere formaten, of de tekst goed leesbaar is op de achtergrond en een passend palet.',
  texto: 'Tekstkleur',
  fondo: 'Achtergrondkleur',
  marcador: 'Bijvoorbeeld: #2563EB',
  selector: (campo) => `${campo}: kiezen met de kleurkiezer`,
  cuentagotas: 'Van het scherm nemen',
  cuentagotasAyuda: 'Klik ergens op het scherm om de kleur daarvan over te nemen. Esc annuleert.',
  intercambiar: 'Tekst en achtergrond omwisselen',
  errorColor:
    'Deze kleur wordt niet herkend. Probeer #2563EB, rgb(37, 99, 235), hsl(221, 83%, 53%) of oklch(55% 0.21 263).',
  alfa: 'Met transparantie wordt geen rekening gehouden: de dekkende kleur wordt gebruikt.',
  fueraDeGama: 'Het scherm kan die kleur niet weergeven: de meest gelijkende wordt gebruikt.',
  formatos: 'Formaten',
  copiarValor: (valor) => `${valor} kopiëren`,
  contraste: 'Contrast',
  niveles: {
    aaNormal: 'AA · normale tekst',
    aaGrande: 'AA · grote tekst',
    aaaNormal: 'AAA · normale tekst',
    aaaGrande: 'AAA · grote tekst',
  },
  cumple: 'Voldoet',
  noCumple: 'Voldoet niet',
  nivelesAyuda:
    'AA is het aanbevolen minimum zodat bijna iedereen kan lezen. “Grote tekst” is 24 px of groter, of 19 px als die vet is.',
  ejemplo: 'Zo ziet het eruit',
  muestraTitulo: 'Een grote kop',
  muestraParrafo: 'Een alinea gewone tekst, in de grootte waarin u leest.',
  muestraBoton: 'Knop',
  sugerencia: (nivel, color, razon) =>
    `Om aan ${nivel} te voldoen is ${color} de meest gelijkende kleur (contrast ${razon}).`,
  usarSugerencia: 'Deze kleur gebruiken',
  sinSugerencia: 'Met deze achtergrond haalt geen enkele tekstkleur AAA.',
  paleta: 'Palet van de tekstkleur',
  tonos: 'Tintenschaal',
  combinaciones: {
    complementario: 'Complementair',
    analogo: 'Analoog',
    triada: 'Triade',
  },
  paletaAyuda: 'Klik op een staal om de code te kopiëren.',
  vacio: 'Typ beide kleuren om het contrast te meten.',
  privacidad: 'Alles wordt op deze computer berekend.',
};

const pl: TextosColores = {
  tarjeta: {
    nombre: 'Kolory',
    descripcion: 'Przeliczyć kolor między formatami, zmierzyć kontrast i ułożyć paletę.',
  },
  claves: 'kolor kontrast paleta dostępność pipeta',
  intro:
    'Wpisz kolor jako HEX, RGB, HSL lub OKLCH. Zobaczysz jego pozostałe formaty, czy tekst dobrze się czyta na tle, oraz pasującą paletę.',
  texto: 'Kolor tekstu',
  fondo: 'Kolor tła',
  marcador: 'Na przykład: #2563EB',
  selector: (campo) => `${campo}: wybierz próbnikiem kolorów`,
  cuentagotas: 'Pobierz z ekranu',
  cuentagotasAyuda: 'Kliknij dowolne miejsce na ekranie, aby pobrać jego kolor. Esc anuluje.',
  intercambiar: 'Zamień tekst z tłem',
  errorColor:
    'Nie rozpoznano tego koloru. Spróbuj #2563EB, rgb(37, 99, 235), hsl(221, 83%, 53%) albo oklch(55% 0.21 263).',
  alfa: 'Przezroczystość nie jest uwzględniana: używany jest kolor kryjący.',
  fueraDeGama: 'Ekran nie może wyświetlić tego koloru: używany jest najbardziej podobny.',
  formatos: 'Formaty',
  copiarValor: (valor) => `Kopiuj ${valor}`,
  contraste: 'Kontrast',
  niveles: {
    aaNormal: 'AA · zwykły tekst',
    aaGrande: 'AA · duży tekst',
    aaaNormal: 'AAA · zwykły tekst',
    aaaGrande: 'AAA · duży tekst',
  },
  cumple: 'Spełnia',
  noCumple: 'Nie spełnia',
  nivelesAyuda:
    'AA to zalecane minimum, dzięki któremu prawie każdy może czytać. „Duży tekst” ma co najmniej 24 px albo 19 px, jeśli jest pogrubiony.',
  ejemplo: 'Tak to wygląda',
  muestraTitulo: 'Duży nagłówek',
  muestraParrafo: 'Akapit zwykłego tekstu w rozmiarze używanym do czytania.',
  muestraBoton: 'Przycisk',
  sugerencia: (nivel, color, razon) =>
    `Aby spełnić ${nivel}, najbardziej podobny kolor to ${color} (kontrast ${razon}).`,
  usarSugerencia: 'Użyj tego koloru',
  sinSugerencia: 'Przy tym tle żaden kolor tekstu nie osiąga AAA.',
  paleta: 'Paleta koloru tekstu',
  tonos: 'Skala odcieni',
  combinaciones: {
    complementario: 'Dopełniający',
    analogo: 'Analogiczne',
    triada: 'Triada',
  },
  paletaAyuda: 'Kliknij próbkę, aby skopiować jej kod.',
  vacio: 'Wpisz oba kolory, aby zmierzyć kontrast.',
  privacidad: 'Wszystko jest obliczane na tym komputerze.',
};

const ru: TextosColores = {
  tarjeta: {
    nombre: 'Цвета',
    descripcion: 'Перевести цвет из одного формата в другой, измерить контраст и собрать палитру.',
  },
  claves: 'цвет контраст палитра доступность пипетка',
  intro:
    'Введите цвет в виде HEX, RGB, HSL или OKLCH. Вы увидите его другие форматы, хорошо ли читается текст на фоне, и подходящую палитру.',
  texto: 'Цвет текста',
  fondo: 'Цвет фона',
  marcador: 'Например: #2563EB',
  selector: (campo) => `${campo}: выбрать в палитре`,
  cuentagotas: 'Взять с экрана',
  cuentagotasAyuda: 'Щёлкните в любом месте экрана, чтобы взять его цвет. Esc отменяет.',
  intercambiar: 'Поменять текст и фон местами',
  errorColor:
    'Этот цвет не распознан. Попробуйте #2563EB, rgb(37, 99, 235), hsl(221, 83%, 53%) или oklch(55% 0.21 263).',
  alfa: 'Прозрачность не учитывается: используется непрозрачный цвет.',
  fueraDeGama: 'Экран не может показать этот цвет: используется самый похожий.',
  formatos: 'Форматы',
  copiarValor: (valor) => `Копировать ${valor}`,
  contraste: 'Контраст',
  niveles: {
    aaNormal: 'AA · обычный текст',
    aaGrande: 'AA · крупный текст',
    aaaNormal: 'AAA · обычный текст',
    aaaGrande: 'AAA · крупный текст',
  },
  cumple: 'Соответствует',
  noCumple: 'Не соответствует',
  nivelesAyuda:
    'AA — рекомендуемый минимум, при котором читать могут почти все. «Крупный текст» — от 24 px или от 19 px, если он полужирный.',
  ejemplo: 'Как это выглядит',
  muestraTitulo: 'Крупный заголовок',
  muestraParrafo: 'Абзац обычного текста того размера, которым обычно читают.',
  muestraBoton: 'Кнопка',
  sugerencia: (nivel, color, razon) =>
    `Чтобы соответствовать ${nivel}, самый похожий цвет — ${color} (контраст ${razon}).`,
  usarSugerencia: 'Использовать этот цвет',
  sinSugerencia: 'С этим фоном ни один цвет текста не достигает AAA.',
  paleta: 'Палитра цвета текста',
  tonos: 'Шкала оттенков',
  combinaciones: {
    complementario: 'Дополнительный',
    analogo: 'Аналогичные',
    triada: 'Триада',
  },
  paletaAyuda: 'Щёлкните образец, чтобы скопировать его код.',
  vacio: 'Введите оба цвета, чтобы измерить контраст.',
  privacidad: 'Всё вычисляется на этом компьютере.',
};

const tr: TextosColores = {
  tarjeta: {
    nombre: 'Renkler',
    descripcion: 'Bir rengi biçimler arasında dönüştürün, kontrastı ölçün ve palet oluşturun.',
  },
  claves: 'renk kontrast palet erişilebilirlik damlalık',
  intro:
    'Bir rengi HEX, RGB, HSL veya OKLCH olarak yazın. Diğer biçimlerini, metnin arka planda rahat okunup okunmadığını ve uyumlu bir paleti görürsünüz.',
  texto: 'Metin rengi',
  fondo: 'Arka plan rengi',
  marcador: 'Örnek: #2563EB',
  selector: (campo) => `${campo}: seçiciyle belirle`,
  cuentagotas: 'Ekrandan al',
  cuentagotasAyuda: 'Rengini almak için ekranda herhangi bir noktaya tıklayın. Esc iptal eder.',
  intercambiar: 'Metin ile arka planı değiştir',
  errorColor:
    'Bu renk tanınmadı. #2563EB, rgb(37, 99, 235), hsl(221, 83%, 53%) veya oklch(55% 0.21 263) deneyin.',
  alfa: 'Saydamlık hesaba katılmaz: opak renk kullanılır.',
  fueraDeGama: 'Ekran bu rengi gösteremiyor: en benzeri kullanılıyor.',
  formatos: 'Biçimler',
  copiarValor: (valor) => `${valor} kopyala`,
  contraste: 'Kontrast',
  niveles: {
    aaNormal: 'AA · normal metin',
    aaGrande: 'AA · büyük metin',
    aaaNormal: 'AAA · normal metin',
    aaaGrande: 'AAA · büyük metin',
  },
  cumple: 'Karşılıyor',
  noCumple: 'Karşılamıyor',
  nivelesAyuda:
    'AA, neredeyse herkesin okuyabilmesi için önerilen en düşük düzeydir. “Büyük metin” 24 px ve üzeri, kalınsa 19 px ve üzeridir.',
  ejemplo: 'Böyle görünür',
  muestraTitulo: 'Büyük bir başlık',
  muestraParrafo: 'Okumak için kullanılan boyutta, normal metinden bir paragraf.',
  muestraBoton: 'Düğme',
  sugerencia: (nivel, color, razon) =>
    `${nivel} düzeyini karşılamak için en benzer renk ${color} (kontrast ${razon}).`,
  usarSugerencia: 'Bu rengi kullan',
  sinSugerencia: 'Bu arka planla hiçbir metin rengi AAA düzeyine ulaşmıyor.',
  paleta: 'Metin renginin paleti',
  tonos: 'Ton ölçeği',
  combinaciones: {
    complementario: 'Tamamlayıcı',
    analogo: 'Komşu renkler',
    triada: 'Üçlü',
  },
  paletaAyuda: 'Kodunu kopyalamak için bir örneğe tıklayın.',
  vacio: 'Kontrastı ölçmek için iki rengi de yazın.',
  privacidad: 'Her şey bu bilgisayarda hesaplanır.',
};

const uk: TextosColores = {
  tarjeta: {
    nombre: 'Кольори',
    descripcion: 'Перевести колір з одного формату в інший, виміряти контраст і скласти палітру.',
  },
  claves: 'колір контраст палітра доступність піпетка',
  intro:
    'Введіть колір у вигляді HEX, RGB, HSL або OKLCH. Ви побачите його інші формати, чи добре читається текст на тлі, та відповідну палітру.',
  texto: 'Колір тексту',
  fondo: 'Колір тла',
  marcador: 'Наприклад: #2563EB',
  selector: (campo) => `${campo}: вибрати в палітрі`,
  cuentagotas: 'Взяти з екрана',
  cuentagotasAyuda: 'Клацніть будь-де на екрані, щоб узяти його колір. Esc скасовує.',
  intercambiar: 'Поміняти текст і тло місцями',
  errorColor:
    'Цей колір не розпізнано. Спробуйте #2563EB, rgb(37, 99, 235), hsl(221, 83%, 53%) або oklch(55% 0.21 263).',
  alfa: 'Прозорість не враховується: використовується непрозорий колір.',
  fueraDeGama: 'Екран не може показати цей колір: використовується найбільш схожий.',
  formatos: 'Формати',
  copiarValor: (valor) => `Копіювати ${valor}`,
  contraste: 'Контраст',
  niveles: {
    aaNormal: 'AA · звичайний текст',
    aaGrande: 'AA · великий текст',
    aaaNormal: 'AAA · звичайний текст',
    aaaGrande: 'AAA · великий текст',
  },
  cumple: 'Відповідає',
  noCumple: 'Не відповідає',
  nivelesAyuda:
    'AA — рекомендований мінімум, за якого читати можуть майже всі. «Великий текст» — від 24 px або від 19 px, якщо він напівжирний.',
  ejemplo: 'Як це виглядає',
  muestraTitulo: 'Великий заголовок',
  muestraParrafo: 'Абзац звичайного тексту того розміру, яким зазвичай читають.',
  muestraBoton: 'Кнопка',
  sugerencia: (nivel, color, razon) =>
    `Щоб відповідати ${nivel}, найбільш схожий колір — ${color} (контраст ${razon}).`,
  usarSugerencia: 'Використати цей колір',
  sinSugerencia: 'З цим тлом жоден колір тексту не досягає AAA.',
  paleta: 'Палітра кольору тексту',
  tonos: 'Шкала відтінків',
  combinaciones: {
    complementario: 'Доповняльний',
    analogo: 'Аналогічні',
    triada: 'Тріада',
  },
  paletaAyuda: 'Клацніть зразок, щоб скопіювати його код.',
  vacio: 'Введіть обидва кольори, щоб виміряти контраст.',
  privacidad: 'Усе обчислюється на цьому комп’ютері.',
};

const zh: TextosColores = {
  tarjeta: {
    nombre: '颜色',
    descripcion: '在各种格式之间转换颜色，测量对比度，生成配色。',
  },
  claves: '颜色 对比度 配色 无障碍 取色器',
  intro:
    '用 HEX、RGB、HSL 或 OKLCH 输入一种颜色，即可看到它的其他格式、文字在背景上是否清晰易读，以及相配的配色。',
  texto: '文字颜色',
  fondo: '背景颜色',
  marcador: '例如：#2563EB',
  selector: (campo) => `${campo}：用选色器选择`,
  cuentagotas: '从屏幕取色',
  cuentagotasAyuda: '点击屏幕上任意位置即可取得该处的颜色。按 Esc 取消。',
  intercambiar: '交换文字和背景',
  errorColor:
    '无法识别这个颜色。请尝试 #2563EB、rgb(37, 99, 235)、hsl(221, 83%, 53%) 或 oklch(55% 0.21 263)。',
  alfa: '不计入透明度：按不透明的颜色计算。',
  fueraDeGama: '屏幕无法显示该颜色：改用最接近的颜色。',
  formatos: '格式',
  copiarValor: (valor) => `复制 ${valor}`,
  contraste: '对比度',
  niveles: {
    aaNormal: 'AA · 普通文字',
    aaGrande: 'AA · 大号文字',
    aaaNormal: 'AAA · 普通文字',
    aaaGrande: 'AAA · 大号文字',
  },
  cumple: '达标',
  noCumple: '未达标',
  nivelesAyuda:
    'AA 是建议的最低标准，让几乎所有人都能看清。“大号文字”指 24 px 及以上，粗体则为 19 px 及以上。',
  ejemplo: '实际效果',
  muestraTitulo: '一个大标题',
  muestraParrafo: '一段普通文字，大小与平时阅读时相同。',
  muestraBoton: '按钮',
  sugerencia: (nivel, color, razon) =>
    `要达到 ${nivel}，最接近的颜色是 ${color}（对比度 ${razon}）。`,
  usarSugerencia: '使用这个颜色',
  sinSugerencia: '在这个背景上，任何文字颜色都达不到 AAA。',
  paleta: '文字颜色的配色',
  tonos: '明暗色阶',
  combinaciones: {
    complementario: '互补色',
    analogo: '邻近色',
    triada: '三色组',
  },
  paletaAyuda: '点击色块即可复制它的代码。',
  vacio: '请输入两种颜色以测量对比度。',
  privacidad: '全部在本机计算。',
};

export const textosColores = { es, en, fr, pt, de, hi, id, it, ja, ko, nl, pl, ru, tr, uk, zh };
