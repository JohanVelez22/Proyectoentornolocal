import type { TextosP11d } from './es';

/** P11 (hi). Misma forma que `es.ts`. */
export const p11dHi: TextosP11d = {
  git: {
    pestana: 'नई गतिविधि',
    boton: (n: number): string => `नई गतिविधि (${n})`,
    botonAyuda: 'रिमोट के नए कमिट और, GitHub जुड़ा होने पर, नए issues, pull requests और टिप्पणियाँ।',
    descripcion:
      'इस प्रोजेक्ट के रिमोट में क्या नया है। जब तक आप «बदलाव लाएँ» नहीं दबाते, आपके फ़ोल्डर में कुछ नहीं बदलता।',
    commitsTitulo: (rama: string): string => `${rama} में नए कमिट`,
    commitsNinguno: 'रिमोट में कोई नया कमिट नहीं है।',
    sinRevisar: 'इस प्रोजेक्ट का रिमोट अभी तक नहीं जाँचा गया। अभी देखने के लिए «रीफ़्रेश» दबाएँ।',
    sinRemoto: 'यह ब्रांच किसी रिमोट ब्रांच को ट्रैक नहीं करती: लाने के लिए कुछ नहीं है।',
    errorRemoto:
      'रिमोट की जाँच नहीं हो सकी। कनेक्शन जाँचें और देखें कि Git की रिपॉज़िटरी तक पहुँच है (टर्मिनल में «git fetch» आज़माएँ), फिर «रीफ़्रेश» दबाएँ।',
    yMas: (n: number): string => `…और ${n} अन्य।`,
    traer: 'बदलाव लाएँ',
    consultado: (fecha: string): string => `जाँचा गया: ${fecha}`,
    actualizar: 'रीफ़्रेश',
    githubTitulo: 'GitHub पर',
    githubNinguna: 'कोई नया issue, pull request या टिप्पणी नहीं है।',
    githubSinSesion:
      'इस रिपॉज़िटरी के नए issues, pull requests और टिप्पणियाँ यहाँ देखने के लिए अपना GitHub खाता जोड़ें।',
    githubError:
      'GitHub की जाँच नहीं हो सकी। कनेक्शन जाँचें और देखें कि आपके खाते की इस रिपॉज़िटरी तक पहुँच है, फिर «रीफ़्रेश» दबाएँ।',
    githubLimite:
      'GitHub ने दोबारा जाँचने से पहले प्रतीक्षा करने को कहा है। आख़िरी बार देखी गई जानकारी दिखाई जा रही है; बाद में फिर कोशिश करें।',
    githubNota: 'केवल पढ़ने के लिए: «पढ़ा हुआ चिह्नित करें» इस कंप्यूटर पर सहेजा जाता है, GitHub पर नहीं।',
    tipoIssue: 'Issue',
    tipoPr: 'Pull request',
    tipoComentario: 'टिप्पणी',
    abrir: 'खोलें',
    marcarLeido: 'पढ़ा हुआ चिह्नित करें',
    marcarTodo: 'सभी को पढ़ा हुआ चिह्नित करें',
    nuevo: 'नया',
    errorAccion: 'कार्रवाई पूरी नहीं हो सकी',
    ajustesIndice: 'इतिहास, Git और ईमेल',
  },
  remoto: {
    canalEtiqueta: 'रिमोट कंट्रोल का चैनल',
    telegramResumen:
      'मुफ़्त। एक Telegram खाता और @BotFather से बनाया गया बॉट चाहिए (लगभग दो मिनट)। इससे सूचनाएँ मिलती हैं और आप अपनी चैट से आदेश दे सकते हैं।',
    whatsappResumen:
      'केवल सूचनाएँ। यह Meta के आधिकारिक API (WhatsApp Cloud API) का उपयोग करता है: Meta डेवलपर खाता चाहिए और Meta हर पहुँचाई गई सूचना का शुल्क लेता है।',
    necesitaTitulo: 'क्या चाहिए',
    necesita1: 'एक Meta डेवलपर खाता और WhatsApp प्रोडक्ट वाला ऐप। इन्हें बनाना मुफ़्त है।',
    necesita2:
      'एक व्यावसायिक नंबर। Meta एक मुफ़्त टेस्ट नंबर देता है, जो केवल आपके अनुमत नंबरों (अधिकतम पाँच) को संदेश भेजता है। नियमित उपयोग के लिए अपना ऐसा नंबर पंजीकृत करें जो WhatsApp ऐप में उपयोग में न हो।',
    necesita3: 'एक स्थायी एक्सेस टोकन और Meta द्वारा स्वीकृत संदेश टेम्पलेट।',
    cuestaTitulo: 'कितना खर्च आता है',
    cuesta1:
      'Meta हर पहुँचाए गए संदेश का शुल्क पाने वाले नंबर के देश के अनुसार लेता है। सूचनाएँ चालू करने से पहले मौजूदा दरें देख लें।',
    cuesta2:
      'WolfCore Dev कोई शुल्क नहीं लेता और कोई बिचौलिया नहीं है: संदेश आपके कंप्यूटर से सीधे Meta को जाते हैं। ज़्यादा खर्च से बचने के लिए प्रति घंटे अधिकतम दस सूचनाएँ भेजी जाती हैं।',
    verTarifas: 'Meta की दरें देखें',
    soloAvisos:
      'WhatsApp से केवल सूचनाएँ भेजी जाती हैं। आदेश पाने के लिए इंटरनेट पर एक सर्वर प्रकाशित करना पड़ता; फ़ोन से आदेश देने के लिए Telegram का उपयोग करें। WhatsApp Web को स्वचालित करने वाले प्रोग्राम उपयोग नहीं किए जाते: Meta ऐसे नंबरों को ब्लॉक कर देता है।',
    asistenteTitulo: 'WhatsApp सूचनाएँ सेट करें',
    p1Titulo: 'Meta में ऐप बनाएँ और उसकी आईडी कॉपी करें',
    p1Texto:
      'Meta for Developers में एक ऐप बनाएँ और WhatsApp प्रोडक्ट जोड़ें। «API सेटअप» में फ़ोन नंबर आईडी और WhatsApp Business खाता आईडी दिखेगी: उन्हें यहाँ कॉपी करें (केवल अंक; यह फ़ोन नंबर नहीं है)।',
    abrirMeta: 'Meta for Developers खोलें',
    idNumero: 'फ़ोन नंबर आईडी',
    idCuenta: 'WhatsApp Business खाता आईडी',
    p2Titulo: 'एक्सेस टोकन चिपकाएँ',
    p2Texto:
      'डैशबोर्ड का अस्थायी टोकन कुछ घंटों में समाप्त हो जाता है। लगातार सूचनाओं के लिए व्यवसाय सेटिंग में एक सिस्टम उपयोगकर्ता बनाएँ और whatsapp_business_messaging तथा whatsapp_business_management अनुमतियों के साथ स्थायी टोकन बनाएँ।',
    token: 'एक्सेस टोकन',
    tokenGuardado: (final: string): string =>
      `टोकन सहेजा गया (अंत में ${final})। यह इस कंप्यूटर पर एन्क्रिप्ट करके रखा जाता है।`,
    guardarComprobar: 'सहेजें और जाँचें',
    numeroVerificado: (telefono: string, nombre: string): string =>
      `Meta इसे पहचानता है: ${telefono} · ${nombre}`,
    borrarToken: 'टोकन हटाएँ',
    borrarTokenTexto: 'इस कंप्यूटर से WhatsApp टोकन हटाएँ? WhatsApp सूचनाएँ बंद हो जाएँगी।',
    p3Titulo: 'अपना WhatsApp नंबर दर्ज करें',
    p3Texto:
      'यह वह नंबर है जिस पर सूचनाएँ आएँगी, देश कोड सहित (उदाहरण: 57 300 123 4567)। यदि आप Meta का टेस्ट नंबर उपयोग करते हैं, तो पहले API डैशबोर्ड में अपना नंबर प्राप्तकर्ता सूची में जोड़ें।',
    destino: 'सूचनाएँ पाने वाला नंबर',
    p4Titulo: 'एक परीक्षण संदेश भेजें',
    p4Texto:
      'Meta हर खाते के साथ जो «hello_world» टेम्पलेट बनाता है, वही भेजा जाता है। यदि वह पहुँचे, तो टोकन, आईडी और आपका नंबर सही हैं।',
    probar: 'परीक्षण संदेश भेजें',
    probarTitulo: 'परीक्षण संदेश भेजें?',
    probarTexto: (numero: string): string =>
      `${numero} पर एक वास्तविक WhatsApp संदेश भेजा जाएगा। Meta अपनी दर के अनुसार इसका शुल्क ले सकता है।`,
    enviado: 'संदेश भेज दिया गया। अपना WhatsApp देखें।',
    p5Titulo: 'सूचना टेम्पलेट बनाएँ',
    p5Texto:
      'Meta केवल स्वीकृत टेम्पलेट से सूचनाएँ भेजने देता है (मुक्त संदेश केवल उस नंबर को आपके संदेश के बाद 24 घंटे तक चलते हैं)। इसे WhatsApp Manager › संदेश टेम्पलेट में «यूटिलिटी» श्रेणी के साथ बनाएँ। समीक्षा में आम तौर पर कुछ मिनट और अधिकतम एक दिन लगता है।',
    plantillaNombre: 'टेम्पलेट का नाम',
    plantillaIdioma: 'भाषा कोड (es, hi, en_US…)',
    plantillaCuerpoTitulo: 'टेम्पलेट का मुख्य भाग (जैसा है वैसा कॉपी करें)',
    plantillaCuerpo: 'WolfCore Dev की सूचना: {{1}}। विवरण: {{2}}। आपके कंप्यूटर से भेजी गई।',
    plantillaEjemplos: 'चरों के उदाहरण: {{1}} «सेवा रुक गई» और {{2}} «Nginx रुक गया»।',
    comprobarPlantilla: 'टेम्पलेट सहेजें और जाँचें',
    probarPlantilla: 'इस टेम्पलेट से परीक्षण करें',
    estadoAprobada: 'Meta द्वारा स्वीकृत।',
    estadoPendiente: 'समीक्षा में है: कुछ मिनट बाद फिर जाँचें।',
    estadoRechazada:
      'Meta ने इसे अस्वीकार या रोक दिया है: WhatsApp Manager में कारण देखें, ठीक करें और फिर जाँचें।',
    estadoOtroIdioma: 'टेम्पलेट मौजूद है, पर भाषा कोड अलग है: यहाँ वही कोड लिखें जो बनाते समय चुना था।',
    estadoNoExiste: 'इस खाते में इस नाम का कोई टेम्पलेट नहीं है: ठीक उसी नाम से बनाएँ और फिर जाँचें।',
    ejemploTitulo: 'परीक्षण संदेश',
    ejemploCuerpo: 'यदि आप यह पढ़ रहे हैं, तो WhatsApp सूचनाएँ काम कर रही हैं',
    p6Titulo: 'सूचनाएँ चालू करें और चुनें कौन-सी',
    p6Texto:
      'हर चुनी गई सूचना आपके टेम्पलेट से भेजी जाती है: एक ही स्रोत से प्रति मिनट अधिकतम एक और प्रति घंटे दस।',
    activar: 'WhatsApp से सूचनाएँ भेजें',
    ultimoBien: (fecha: string): string => `पिछला प्रेषण: ${fecha}। Meta ने स्वीकार किया।`,
    ultimoMal: (fecha: string, motivo: string): string => `पिछला प्रेषण: ${fecha}। विफल: ${motivo}`,
    omitidos: (n: number): string => `आवृत्ति सीमा के कारण ${n} सूचनाएँ नहीं भेजी गईं।`,
    desvincular: 'WhatsApp हटाएँ',
    desvincularTexto: 'इस कंप्यूटर से टोकन और WhatsApp की पूरी सेटिंग हटाएँ? Meta में कुछ नहीं बदलता।',
  },
  codigos: {
    'whatsapp.argumento_invalido': 'मान्य नहीं: {campo}। जाँचकर फिर प्रयास करें।',
    'whatsapp.token_invalido':
      'यह पाठ Meta का एक्सेस टोकन नहीं लगता। इसे ऐप डैशबोर्ड से बिना स्पेस के पूरा कॉपी करें।',
    'whatsapp.token_rechazado':
      'Meta ने टोकन अस्वीकार कर दिया: वह समाप्त हो गया या रद्द कर दिया गया। नया टोकन बनाएँ (बेहतर है सिस्टम उपयोगकर्ता का स्थायी टोकन) और चरण 2 में चिपकाएँ।',
    'whatsapp.sin_permiso':
      'टोकन के पास इस नंबर की अनुमति नहीं है। उसे whatsapp_business_messaging और whatsapp_business_management अनुमतियाँ दें और WhatsApp खाता सिस्टम उपयोगकर्ता को सौंपें।',
    'whatsapp.destino_no_permitido':
      'Meta उस नंबर को संदेश भेजने नहीं देता। टेस्ट नंबर के साथ, पहले उसे API डैशबोर्ड की प्राप्तकर्ता सूची में जोड़ें।',
    'whatsapp.plantilla':
      'Meta टेम्पलेट स्वीकार नहीं करता: वह इस नाम और भाषा में मौजूद नहीं है, स्वीकृत नहीं है या उसके चर मेल नहीं खाते। चरण 5 में जाँचें।',
    'whatsapp.limite': 'Meta ने फ़िलहाल भेजना सीमित कर दिया है। कुछ मिनट रुककर फिर प्रयास करें।',
    'whatsapp.no_entregable': 'संदेश पहुँचाया नहीं जा सका। जाँचें कि नंबर पर WhatsApp है और देश कोड शामिल है।',
    'whatsapp.pago': 'Meta को WhatsApp Business खाते में मान्य भुगतान विधि चाहिए। इसे व्यवसाय सेटिंग में जोड़ें।',
    'whatsapp.dato_rechazado': 'Meta ने कोई मान अस्वीकार किया। चरण 1 की आईडी और गंतव्य नंबर जाँचें।',
    'whatsapp.fallo': 'Meta ने त्रुटि लौटाई (कोड {estado})। बाद में फिर प्रयास करें।',
    'whatsapp.sin_red': 'Meta से कनेक्ट नहीं हो सका। अपना इंटरनेट कनेक्शन जाँचें और फिर प्रयास करें।',
    'whatsapp.sin_confirmar': 'आगे बढ़ने से पहले संवाद में कार्रवाई की पुष्टि करें।',
    'whatsapp.incompleto': 'सेटअप अधूरा है: विज़ार्ड के पिछले चरण पूरे करें (आईडी, टोकन और गंतव्य नंबर)।',
  },
};
