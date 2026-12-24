/**
 * Textos añadidos tras estudiar la revisión de Antigravity y Cursor (comentar un cambio para la IA,
 * plegar todo, aceptar o rechazar todo con el teclado) y la nota de uso personal de la API pública
 * de VirusTotal. 16 idiomas; `es` es la forma de referencia.
 */
const es = {
  comentar: 'Comentar',
  comentarAyuda:
    'Dígale a la IA qué quiere distinto en este cambio; se envía con su próximo mensaje',
  comentarTitulo: (ruta: string, n: number) => `Comentario para la IA · ${ruta}, cambio ${n}`,
  comentarMarcador: 'Por ejemplo: usa una constante con nombre en vez de este número',
  comentarGuardar: 'Añadir comentario',
  comentarios: (n: number) => (n === 1 ? '1 comentario para la IA' : `${n} comentarios para la IA`),
  comentariosNota: 'Se envían con su próximo mensaje. Puede enviarlo sin escribir nada más.',
  quitarComentario: 'Quitar comentario',
  comentariosIntro: 'Comentarios sobre los cambios que propusiste (corrígelos así):',
  comentarioLinea: (ruta: string, n: number, texto: string) => `- ${ruta}, cambio ${n}: ${texto}`,
  codigoDelCambio: 'Código de ese cambio',
  plegarTodo: 'Plegar todo',
  desplegarTodo: 'Desplegar todo',
  atajoAceptarTodo: 'Aceptar todos los cambios pendientes',
  atajoRechazarTodo: 'Rechazar todos los cambios pendientes',
  vtUsoPersonal:
    'La clave gratuita es para uso personal: VirusTotal no permite usarla en productos o servicios comerciales.',
};
export type TextosRevisionIaMas = typeof es;

const en: TextosRevisionIaMas = {
  comentar: 'Comment',
  comentarAyuda:
    'Tell the AI what you want different in this change; it is sent with your next message',
  comentarTitulo: (ruta, n) => `Comment for the AI · ${ruta}, change ${n}`,
  comentarMarcador: 'For example: use a named constant instead of this number',
  comentarGuardar: 'Add comment',
  comentarios: (n) => (n === 1 ? '1 comment for the AI' : `${n} comments for the AI`),
  comentariosNota:
    'They are sent with your next message. You can send it without typing anything else.',
  quitarComentario: 'Remove comment',
  comentariosIntro: 'Comments on the changes you proposed (fix them like this):',
  comentarioLinea: (ruta, n, texto) => `- ${ruta}, change ${n}: ${texto}`,
  codigoDelCambio: 'Code of that change',
  plegarTodo: 'Collapse all',
  desplegarTodo: 'Expand all',
  atajoAceptarTodo: 'Accept all pending changes',
  atajoRechazarTodo: 'Reject all pending changes',
  vtUsoPersonal:
    'The free key is for personal use: VirusTotal does not allow it in commercial products or services.',
};

const pt: TextosRevisionIaMas = {
  comentar: 'Comentar',
  comentarAyuda:
    'Diga à IA o que quer diferente nesta alteração; é enviado com a sua próxima mensagem',
  comentarTitulo: (ruta, n) => `Comentário para a IA · ${ruta}, alteração ${n}`,
  comentarMarcador: 'Por exemplo: use uma constante com nome em vez deste número',
  comentarGuardar: 'Adicionar comentário',
  comentarios: (n) => (n === 1 ? '1 comentário para a IA' : `${n} comentários para a IA`),
  comentariosNota: 'São enviados com a sua próxima mensagem. Pode enviá-la sem escrever mais nada.',
  quitarComentario: 'Remover comentário',
  comentariosIntro: 'Comentários sobre as alterações que propuseste (corrige-as assim):',
  comentarioLinea: (ruta, n, texto) => `- ${ruta}, alteração ${n}: ${texto}`,
  codigoDelCambio: 'Código dessa alteração',
  plegarTodo: 'Recolher tudo',
  desplegarTodo: 'Expandir tudo',
  atajoAceptarTodo: 'Aceitar todas as alterações pendentes',
  atajoRechazarTodo: 'Rejeitar todas as alterações pendentes',
  vtUsoPersonal:
    'A chave gratuita é para uso pessoal: o VirusTotal não permite usá-la em produtos ou serviços comerciais.',
};

const fr: TextosRevisionIaMas = {
  comentar: 'Commenter',
  comentarAyuda:
    'Dites à l’IA ce que vous voulez de différent dans ce changement ; c’est envoyé avec votre prochain message',
  comentarTitulo: (ruta, n) => `Commentaire pour l’IA · ${ruta}, changement ${n}`,
  comentarMarcador: 'Par exemple : utilise une constante nommée au lieu de ce nombre',
  comentarGuardar: 'Ajouter le commentaire',
  comentarios: (n) => (n === 1 ? '1 commentaire pour l’IA' : `${n} commentaires pour l’IA`),
  comentariosNota:
    'Ils partent avec votre prochain message. Vous pouvez l’envoyer sans rien écrire de plus.',
  quitarComentario: 'Retirer le commentaire',
  comentariosIntro: 'Commentaires sur les changements proposés (corrige-les ainsi) :',
  comentarioLinea: (ruta, n, texto) => `- ${ruta}, changement ${n} : ${texto}`,
  codigoDelCambio: 'Code de ce changement',
  plegarTodo: 'Tout replier',
  desplegarTodo: 'Tout déplier',
  atajoAceptarTodo: 'Accepter tous les changements en attente',
  atajoRechazarTodo: 'Refuser tous les changements en attente',
  vtUsoPersonal:
    'La clé gratuite est réservée à un usage personnel : VirusTotal interdit son emploi dans des produits ou services commerciaux.',
};

const de: TextosRevisionIaMas = {
  comentar: 'Kommentieren',
  comentarAyuda:
    'Sagen Sie der KI, was an dieser Änderung anders sein soll; es wird mit Ihrer nächsten Nachricht gesendet',
  comentarTitulo: (ruta, n) => `Kommentar für die KI · ${ruta}, Änderung ${n}`,
  comentarMarcador: 'Zum Beispiel: nutze eine benannte Konstante statt dieser Zahl',
  comentarGuardar: 'Kommentar hinzufügen',
  comentarios: (n) => (n === 1 ? '1 Kommentar für die KI' : `${n} Kommentare für die KI`),
  comentariosNota:
    'Sie werden mit Ihrer nächsten Nachricht gesendet. Sie können sie auch ohne weiteren Text senden.',
  quitarComentario: 'Kommentar entfernen',
  comentariosIntro: 'Kommentare zu deinen vorgeschlagenen Änderungen (korrigiere sie so):',
  comentarioLinea: (ruta, n, texto) => `- ${ruta}, Änderung ${n}: ${texto}`,
  codigoDelCambio: 'Code dieser Änderung',
  plegarTodo: 'Alle einklappen',
  desplegarTodo: 'Alle ausklappen',
  atajoAceptarTodo: 'Alle offenen Änderungen annehmen',
  atajoRechazarTodo: 'Alle offenen Änderungen ablehnen',
  vtUsoPersonal:
    'Der kostenlose Schlüssel ist für den privaten Gebrauch: VirusTotal erlaubt ihn nicht in kommerziellen Produkten oder Diensten.',
};

const it: TextosRevisionIaMas = {
  comentar: 'Commenta',
  comentarAyuda:
    'Dica all’IA cosa vuole di diverso in questa modifica; viene inviato con il suo prossimo messaggio',
  comentarTitulo: (ruta, n) => `Commento per l’IA · ${ruta}, modifica ${n}`,
  comentarMarcador: 'Per esempio: usa una costante con nome invece di questo numero',
  comentarGuardar: 'Aggiungi commento',
  comentarios: (n) => (n === 1 ? '1 commento per l’IA' : `${n} commenti per l’IA`),
  comentariosNota:
    'Vengono inviati con il suo prossimo messaggio. Può inviarlo senza scrivere altro.',
  quitarComentario: 'Togli commento',
  comentariosIntro: 'Commenti sulle modifiche che hai proposto (correggile così):',
  comentarioLinea: (ruta, n, texto) => `- ${ruta}, modifica ${n}: ${texto}`,
  codigoDelCambio: 'Codice di quella modifica',
  plegarTodo: 'Comprimi tutto',
  desplegarTodo: 'Espandi tutto',
  atajoAceptarTodo: 'Accetta tutte le modifiche in sospeso',
  atajoRechazarTodo: 'Rifiuta tutte le modifiche in sospeso',
  vtUsoPersonal:
    'La chiave gratuita è per uso personale: VirusTotal non ne consente l’uso in prodotti o servizi commerciali.',
};

const nl: TextosRevisionIaMas = {
  comentar: 'Opmerking',
  comentarAyuda:
    'Vertel de AI wat er anders moet in deze wijziging; het gaat mee met uw volgende bericht',
  comentarTitulo: (ruta, n) => `Opmerking voor de AI · ${ruta}, wijziging ${n}`,
  comentarMarcador: 'Bijvoorbeeld: gebruik een benoemde constante in plaats van dit getal',
  comentarGuardar: 'Opmerking toevoegen',
  comentarios: (n) => (n === 1 ? '1 opmerking voor de AI' : `${n} opmerkingen voor de AI`),
  comentariosNota:
    'Ze gaan mee met uw volgende bericht. U kunt het versturen zonder verder iets te typen.',
  quitarComentario: 'Opmerking weghalen',
  comentariosIntro: 'Opmerkingen bij je voorgestelde wijzigingen (verbeter ze zo):',
  comentarioLinea: (ruta, n, texto) => `- ${ruta}, wijziging ${n}: ${texto}`,
  codigoDelCambio: 'Code van die wijziging',
  plegarTodo: 'Alles inklappen',
  desplegarTodo: 'Alles uitklappen',
  atajoAceptarTodo: 'Alle openstaande wijzigingen accepteren',
  atajoRechazarTodo: 'Alle openstaande wijzigingen afwijzen',
  vtUsoPersonal:
    'De gratis sleutel is voor persoonlijk gebruik: VirusTotal staat hem niet toe in commerciële producten of diensten.',
};

const pl: TextosRevisionIaMas = {
  comentar: 'Skomentuj',
  comentarAyuda:
    'Powiedz AI, co ma być inaczej w tej zmianie; zostanie to wysłane z następną wiadomością',
  comentarTitulo: (ruta, n) => `Komentarz dla AI · ${ruta}, zmiana ${n}`,
  comentarMarcador: 'Na przykład: użyj nazwanej stałej zamiast tej liczby',
  comentarGuardar: 'Dodaj komentarz',
  comentarios: (n) => (n === 1 ? '1 komentarz dla AI' : `Komentarze dla AI: ${n}`),
  comentariosNota:
    'Zostaną wysłane z następną wiadomością. Można ją wysłać bez dopisywania tekstu.',
  quitarComentario: 'Usuń komentarz',
  comentariosIntro: 'Komentarze do zaproponowanych zmian (popraw je tak):',
  comentarioLinea: (ruta, n, texto) => `- ${ruta}, zmiana ${n}: ${texto}`,
  codigoDelCambio: 'Kod tej zmiany',
  plegarTodo: 'Zwiń wszystko',
  desplegarTodo: 'Rozwiń wszystko',
  atajoAceptarTodo: 'Przyjmij wszystkie oczekujące zmiany',
  atajoRechazarTodo: 'Odrzuć wszystkie oczekujące zmiany',
  vtUsoPersonal:
    'Darmowy klucz jest do użytku osobistego: VirusTotal nie pozwala używać go w komercyjnych produktach ani usługach.',
};

const ru: TextosRevisionIaMas = {
  comentar: 'Комментарий',
  comentarAyuda:
    'Скажите ИИ, что изменить в этой правке; комментарий уйдёт вместе со следующим сообщением',
  comentarTitulo: (ruta, n) => `Комментарий для ИИ · ${ruta}, правка ${n}`,
  comentarMarcador: 'Например: используй именованную константу вместо этого числа',
  comentarGuardar: 'Добавить комментарий',
  comentarios: (n) => `Комментарии для ИИ: ${n}`,
  comentariosNota:
    'Они отправятся со следующим сообщением. Его можно отправить, ничего больше не написав.',
  quitarComentario: 'Убрать комментарий',
  comentariosIntro: 'Комментарии к предложенным правкам (исправь их так):',
  comentarioLinea: (ruta, n, texto) => `- ${ruta}, правка ${n}: ${texto}`,
  codigoDelCambio: 'Код этой правки',
  plegarTodo: 'Свернуть всё',
  desplegarTodo: 'Развернуть всё',
  atajoAceptarTodo: 'Принять все ожидающие правки',
  atajoRechazarTodo: 'Отклонить все ожидающие правки',
  vtUsoPersonal:
    'Бесплатный ключ — для личного использования: VirusTotal не разрешает применять его в коммерческих продуктах и сервисах.',
};

const uk: TextosRevisionIaMas = {
  comentar: 'Коментар',
  comentarAyuda:
    'Скажіть ШІ, що змінити в цій правці; коментар піде разом із наступним повідомленням',
  comentarTitulo: (ruta, n) => `Коментар для ШІ · ${ruta}, правка ${n}`,
  comentarMarcador: 'Наприклад: використай іменовану константу замість цього числа',
  comentarGuardar: 'Додати коментар',
  comentarios: (n) => `Коментарі для ШІ: ${n}`,
  comentariosNota:
    'Вони підуть із наступним повідомленням. Його можна надіслати, нічого більше не написавши.',
  quitarComentario: 'Прибрати коментар',
  comentariosIntro: 'Коментарі до запропонованих правок (виправ їх так):',
  comentarioLinea: (ruta, n, texto) => `- ${ruta}, правка ${n}: ${texto}`,
  codigoDelCambio: 'Код цієї правки',
  plegarTodo: 'Згорнути все',
  desplegarTodo: 'Розгорнути все',
  atajoAceptarTodo: 'Прийняти всі правки, що очікують',
  atajoRechazarTodo: 'Відхилити всі правки, що очікують',
  vtUsoPersonal:
    'Безкоштовний ключ — для особистого користування: VirusTotal не дозволяє використовувати його в комерційних продуктах чи сервісах.',
};

const tr: TextosRevisionIaMas = {
  comentar: 'Yorum yap',
  comentarAyuda:
    'Bu değişiklikte neyin farklı olmasını istediğinizi yapay zekâya söyleyin; bir sonraki mesajınızla gönderilir',
  comentarTitulo: (ruta, n) => `Yapay zekâ için yorum · ${ruta}, değişiklik ${n}`,
  comentarMarcador: 'Örneğin: bu sayı yerine adlandırılmış bir sabit kullan',
  comentarGuardar: 'Yorum ekle',
  comentarios: (n) => `Yapay zekâ için yorumlar: ${n}`,
  comentariosNota:
    'Bir sonraki mesajınızla gönderilir. Başka bir şey yazmadan da gönderebilirsiniz.',
  quitarComentario: 'Yorumu kaldır',
  comentariosIntro: 'Önerdiğin değişikliklerle ilgili yorumlar (bunları böyle düzelt):',
  comentarioLinea: (ruta, n, texto) => `- ${ruta}, değişiklik ${n}: ${texto}`,
  codigoDelCambio: 'O değişikliğin kodu',
  plegarTodo: 'Tümünü daralt',
  desplegarTodo: 'Tümünü genişlet',
  atajoAceptarTodo: 'Bekleyen tüm değişiklikleri kabul et',
  atajoRechazarTodo: 'Bekleyen tüm değişiklikleri reddet',
  vtUsoPersonal:
    'Ücretsiz anahtar kişisel kullanım içindir: VirusTotal ticari ürün veya hizmetlerde kullanılmasına izin vermez.',
};

const hi: TextosRevisionIaMas = {
  comentar: 'टिप्पणी',
  comentarAyuda: 'AI को बताएँ कि इस बदलाव में क्या अलग चाहिए; यह आपके अगले संदेश के साथ भेजा जाएगा',
  comentarTitulo: (ruta, n) => `AI के लिए टिप्पणी · ${ruta}, बदलाव ${n}`,
  comentarMarcador: 'उदाहरण: इस संख्या की जगह नाम वाला स्थिरांक इस्तेमाल करो',
  comentarGuardar: 'टिप्पणी जोड़ें',
  comentarios: (n) => `AI के लिए टिप्पणियाँ: ${n}`,
  comentariosNota: 'ये आपके अगले संदेश के साथ जाएँगी। आप बिना कुछ और लिखे भी भेज सकते हैं।',
  quitarComentario: 'टिप्पणी हटाएँ',
  comentariosIntro: 'तुम्हारे सुझाए बदलावों पर टिप्पणियाँ (इन्हें ऐसे ठीक करो):',
  comentarioLinea: (ruta, n, texto) => `- ${ruta}, बदलाव ${n}: ${texto}`,
  codigoDelCambio: 'उस बदलाव का कोड',
  plegarTodo: 'सब समेटें',
  desplegarTodo: 'सब खोलें',
  atajoAceptarTodo: 'सभी बाकी बदलाव स्वीकार करें',
  atajoRechazarTodo: 'सभी बाकी बदलाव अस्वीकार करें',
  vtUsoPersonal:
    'मुफ़्त कुंजी निजी उपयोग के लिए है: VirusTotal इसे व्यावसायिक उत्पादों या सेवाओं में इस्तेमाल करने की अनुमति नहीं देता।',
};

const id: TextosRevisionIaMas = {
  comentar: 'Komentari',
  comentarAyuda:
    'Beri tahu AI apa yang ingin Anda ubah pada perubahan ini; dikirim bersama pesan Anda berikutnya',
  comentarTitulo: (ruta, n) => `Komentar untuk AI · ${ruta}, perubahan ${n}`,
  comentarMarcador: 'Misalnya: pakai konstanta bernama alih-alih angka ini',
  comentarGuardar: 'Tambah komentar',
  comentarios: (n) => `Komentar untuk AI: ${n}`,
  comentariosNota:
    'Dikirim bersama pesan Anda berikutnya. Anda bisa mengirimnya tanpa menulis apa pun lagi.',
  quitarComentario: 'Hapus komentar',
  comentariosIntro: 'Komentar tentang perubahan yang kamu usulkan (perbaiki seperti ini):',
  comentarioLinea: (ruta, n, texto) => `- ${ruta}, perubahan ${n}: ${texto}`,
  codigoDelCambio: 'Kode perubahan itu',
  plegarTodo: 'Ciutkan semua',
  desplegarTodo: 'Bentangkan semua',
  atajoAceptarTodo: 'Terima semua perubahan yang menunggu',
  atajoRechazarTodo: 'Tolak semua perubahan yang menunggu',
  vtUsoPersonal:
    'Kunci gratis untuk penggunaan pribadi: VirusTotal tidak mengizinkannya dipakai di produk atau layanan komersial.',
};

const ja: TextosRevisionIaMas = {
  comentar: 'コメント',
  comentarAyuda: 'この変更で直してほしい点を AI に伝えます。次のメッセージと一緒に送られます',
  comentarTitulo: (ruta, n) => `AI へのコメント · ${ruta}、変更 ${n}`,
  comentarMarcador: '例: この数字の代わりに名前付きの定数を使って',
  comentarGuardar: 'コメントを追加',
  comentarios: (n) => `AI へのコメント: ${n}`,
  comentariosNota: '次のメッセージと一緒に送られます。ほかに何も書かずに送ることもできます。',
  quitarComentario: 'コメントを削除',
  comentariosIntro: '提案された変更へのコメント（このように直して）:',
  comentarioLinea: (ruta, n, texto) => `- ${ruta}、変更 ${n}: ${texto}`,
  codigoDelCambio: 'その変更のコード',
  plegarTodo: 'すべて折りたたむ',
  desplegarTodo: 'すべて展開',
  atajoAceptarTodo: '保留中の変更をすべて承認',
  atajoRechazarTodo: '保留中の変更をすべて却下',
  vtUsoPersonal:
    '無料のキーは個人利用向けです。VirusTotal は商用の製品やサービスでの利用を認めていません。',
};

const ko: TextosRevisionIaMas = {
  comentar: '댓글',
  comentarAyuda: '이 변경에서 무엇을 다르게 할지 AI에 알려 주세요. 다음 메시지와 함께 보내집니다',
  comentarTitulo: (ruta, n) => `AI에게 남기는 댓글 · ${ruta}, 변경 ${n}`,
  comentarMarcador: '예: 이 숫자 대신 이름 있는 상수를 써 줘',
  comentarGuardar: '댓글 추가',
  comentarios: (n) => `AI에게 남긴 댓글: ${n}`,
  comentariosNota: '다음 메시지와 함께 보내집니다. 다른 내용 없이 보내도 됩니다.',
  quitarComentario: '댓글 삭제',
  comentariosIntro: '제안한 변경에 대한 댓글 (이렇게 고쳐 줘):',
  comentarioLinea: (ruta, n, texto) => `- ${ruta}, 변경 ${n}: ${texto}`,
  codigoDelCambio: '그 변경의 코드',
  plegarTodo: '모두 접기',
  desplegarTodo: '모두 펼치기',
  atajoAceptarTodo: '대기 중인 변경 모두 수락',
  atajoRechazarTodo: '대기 중인 변경 모두 거절',
  vtUsoPersonal:
    '무료 키는 개인용입니다. VirusTotal은 상업용 제품이나 서비스에서 쓰는 것을 허용하지 않습니다.',
};

const zh: TextosRevisionIaMas = {
  comentar: '评论',
  comentarAyuda: '告诉 AI 这处修改想改成什么样；会随您的下一条消息一起发送',
  comentarTitulo: (ruta, n) => `给 AI 的评论 · ${ruta}，修改 ${n}`,
  comentarMarcador: '例如：用一个有名字的常量代替这个数字',
  comentarGuardar: '添加评论',
  comentarios: (n) => `给 AI 的评论：${n}`,
  comentariosNota: '会随您的下一条消息发送。也可以不写别的内容直接发送。',
  quitarComentario: '删除评论',
  comentariosIntro: '对你提出的修改的评论（请这样改）：',
  comentarioLinea: (ruta, n, texto) => `- ${ruta}，修改 ${n}：${texto}`,
  codigoDelCambio: '这处修改的代码',
  plegarTodo: '全部折叠',
  desplegarTodo: '全部展开',
  atajoAceptarTodo: '接受所有待定修改',
  atajoRechazarTodo: '拒绝所有待定修改',
  vtUsoPersonal: '免费密钥仅供个人使用：VirusTotal 不允许将其用于商业产品或服务。',
};

export const textosRevisionIaMas = {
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
