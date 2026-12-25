/**
 * Textos de «Traducir y explicar»: la acción que, en el editor, los registros, los errores de la
 * depuración y los terminales, traduce el texto seleccionado al idioma de la app y, si es un error,
 * explica qué significa y cómo arreglarlo. 16 idiomas; `es` es la forma de referencia.
 */
const es = {
  accion: 'Traducir y explicar',
  ayuda: 'Traduce al idioma de la app y, si es un error, dice qué significa y cómo arreglarlo',
  titulo: 'Traducción',
  traduciendo: 'Traduciendo…',
  vacio: 'El modelo no devolvió nada.',
  nubeNoAceptada: 'Para traducir con un modelo en la nube, acéptelo primero en el Chat.',
};
export type TextosTraducir = typeof es;

const en: TextosTraducir = {
  accion: 'Translate and explain',
  ayuda:
    "Translates into the app's language and, if it's an error, says what it means and how to fix it",
  titulo: 'Translation',
  traduciendo: 'Translating…',
  vacio: 'The model returned nothing.',
  nubeNoAceptada: 'To translate with a cloud model, accept it first in Chat.',
};

const pt: TextosTraducir = {
  accion: 'Traduzir e explicar',
  ayuda: 'Traduz para o idioma da app e, se for um erro, diz o que significa e como resolvê-lo',
  titulo: 'Tradução',
  traduciendo: 'A traduzir…',
  vacio: 'O modelo não devolveu nada.',
  nubeNoAceptada: 'Para traduzir com um modelo na nuvem, aceite-o primeiro no Chat.',
};

const fr: TextosTraducir = {
  accion: 'Traduire et expliquer',
  ayuda:
    "Traduit dans la langue de l'application et, en cas d'erreur, indique ce qu'elle signifie et comment la corriger",
  titulo: 'Traduction',
  traduciendo: 'Traduction…',
  vacio: "Le modèle n'a rien renvoyé.",
  nubeNoAceptada: "Pour traduire avec un modèle dans le cloud, acceptez-le d'abord dans le Chat.",
};

const de: TextosTraducir = {
  accion: 'Übersetzen und erklären',
  ayuda:
    'Übersetzt in die App-Sprache und erklärt bei einem Fehler, was er bedeutet und wie man ihn behebt',
  titulo: 'Übersetzung',
  traduciendo: 'Wird übersetzt…',
  vacio: 'Das Modell hat nichts zurückgegeben.',
  nubeNoAceptada: 'Um mit einem Cloud-Modell zu übersetzen, akzeptieren Sie es zuerst im Chat.',
};

const it: TextosTraducir = {
  accion: 'Traduci e spiega',
  ayuda: "Traduce nella lingua dell'app e, se è un errore, dice cosa significa e come risolverlo",
  titulo: 'Traduzione',
  traduciendo: 'Traduzione in corso…',
  vacio: 'Il modello non ha restituito nulla.',
  nubeNoAceptada: 'Per tradurre con un modello nel cloud, accettalo prima nella Chat.',
};

const nl: TextosTraducir = {
  accion: 'Vertalen en uitleggen',
  ayuda:
    'Vertaalt naar de taal van de app en legt bij een fout uit wat die betekent en hoe je die oplost',
  titulo: 'Vertaling',
  traduciendo: 'Vertalen…',
  vacio: 'Het model gaf niets terug.',
  nubeNoAceptada: 'Om met een cloudmodel te vertalen, accepteer het eerst in de Chat.',
};

const pl: TextosTraducir = {
  accion: 'Przetłumacz i wyjaśnij',
  ayuda: 'Tłumaczy na język aplikacji, a jeśli to błąd, wyjaśnia, co oznacza i jak go naprawić',
  titulo: 'Tłumaczenie',
  traduciendo: 'Tłumaczenie…',
  vacio: 'Model nic nie zwrócił.',
  nubeNoAceptada: 'Aby tłumaczyć modelem w chmurze, zaakceptuj go najpierw w Czacie.',
};

const ru: TextosTraducir = {
  accion: 'Перевести и объяснить',
  ayuda:
    'Переводит на язык приложения и, если это ошибка, объясняет, что она значит и как её исправить',
  titulo: 'Перевод',
  traduciendo: 'Перевод…',
  vacio: 'Модель ничего не вернула.',
  nubeNoAceptada: 'Чтобы переводить облачной моделью, сначала примите её в Чате.',
};

const uk: TextosTraducir = {
  accion: 'Перекласти та пояснити',
  ayuda:
    'Перекладає мовою застосунку і, якщо це помилка, пояснює, що вона означає і як її виправити',
  titulo: 'Переклад',
  traduciendo: 'Переклад…',
  vacio: 'Модель нічого не повернула.',
  nubeNoAceptada: 'Щоб перекладати хмарною моделлю, спочатку прийміть її в Чаті.',
};

const tr: TextosTraducir = {
  accion: 'Çevir ve açıkla',
  ayuda:
    'Uygulamanın diline çevirir ve bir hataysa ne anlama geldiğini ve nasıl düzeltileceğini söyler',
  titulo: 'Çeviri',
  traduciendo: 'Çevriliyor…',
  vacio: 'Model hiçbir şey döndürmedi.',
  nubeNoAceptada: 'Bulut modeliyle çeviri yapmak için önce Sohbet’te kabul edin.',
};

const hi: TextosTraducir = {
  accion: 'अनुवाद करें और समझाएँ',
  ayuda: 'ऐप की भाषा में अनुवाद करता है और अगर यह त्रुटि है तो बताता है कि इसका क्या मतलब है और इसे कैसे ठीक करें',
  titulo: 'अनुवाद',
  traduciendo: 'अनुवाद हो रहा है…',
  vacio: 'मॉडल ने कुछ नहीं लौटाया।',
  nubeNoAceptada: 'क्लाउड मॉडल से अनुवाद करने के लिए, पहले चैट में इसे स्वीकार करें।',
};

const id: TextosTraducir = {
  accion: 'Terjemahkan dan jelaskan',
  ayuda:
    'Menerjemahkan ke bahasa aplikasi dan, jika berupa kesalahan, menjelaskan artinya dan cara memperbaikinya',
  titulo: 'Terjemahan',
  traduciendo: 'Menerjemahkan…',
  vacio: 'Model tidak mengembalikan apa pun.',
  nubeNoAceptada: 'Untuk menerjemahkan dengan model cloud, setujui dulu di Chat.',
};

const ja: TextosTraducir = {
  accion: '翻訳して説明',
  ayuda: 'アプリの言語に翻訳し、エラーの場合は意味と直し方を説明します',
  titulo: '翻訳',
  traduciendo: '翻訳中…',
  vacio: 'モデルは何も返しませんでした。',
  nubeNoAceptada: 'クラウドのモデルで翻訳するには、先にチャットで同意してください。',
};

const ko: TextosTraducir = {
  accion: '번역하고 설명',
  ayuda: '앱 언어로 번역하고, 오류라면 의미와 해결 방법을 설명합니다',
  titulo: '번역',
  traduciendo: '번역 중…',
  vacio: '모델이 아무것도 반환하지 않았습니다.',
  nubeNoAceptada: '클라우드 모델로 번역하려면 먼저 채팅에서 동의하세요.',
};

const zh: TextosTraducir = {
  accion: '翻译并解释',
  ayuda: '翻译成应用的语言；如果是错误，说明含义和修复方法',
  titulo: '翻译',
  traduciendo: '正在翻译…',
  vacio: '模型没有返回任何内容。',
  nubeNoAceptada: '要使用云端模型翻译，请先在聊天中同意。',
};

export const textosTraducir = {
  es,
  en,
  pt,
  fr,
  de,
  it,
  nl,
  pl,
  ru,
  uk,
  tr,
  hi,
  id,
  ja,
  ko,
  zh,
};
