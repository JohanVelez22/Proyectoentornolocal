import type { TextosR11 } from './es';

/** Ronda del 11 de diciembre (hi). Misma forma que `es.ts`. */
export const r11Hi: TextosR11 = {
  pdf: {
    pistaEditar: 'टेक्स्ट संपादित करने के लिए डबल-क्लिक करें, Enter दबाएँ, या पहले से चुना हो तो एक बार क्लिक करें',
    editarTexto: 'टेक्स्ट संपादित करें',
    editarTextoAyuda: 'चुने हुए टेक्स्ट या नोट में लिखें (डबल-क्लिक या Enter से भी)',
    cambiadoTitulo: 'PDF संपादक के बाहर बदल गई है',
    cambiadoTexto: (nombre: string) =>
      `जब से आपने ${nombre} को यहाँ खोला है, किसी दूसरे प्रोग्राम ने उसे बदल दिया, हटा दिया या दूसरी जगह रख दिया है। अभी कुछ भी सहेजा नहीं गया है: अगर आप इसे अभी बदलते हैं, तो वह बदलाव खो जाएगा।`,
    cambiadoOpciones:
      'सबसे सुरक्षित तरीका है अपना काम एक प्रति के रूप में सहेजना। «फिर से लोड करें» डिस्क पर अभी जो है उसे लाता है और यहाँ किए गए आपके संपादन हटा देता है। «फिर भी बदलें» पहले डिस्क पर अभी जो है उसकी एक प्रति सहेजता है।',
    cambiadoCopia: 'प्रति के रूप में सहेजें…',
    cambiadoRecargar: 'फिर से लोड करें',
    cambiadoReemplazar: 'फिर भी बदलें',
  },
  redes: {
    tipos: { wifi: 'Wi-Fi', ethernet: 'केबल', otro: 'अन्य नेटवर्क' },
    recomendada: 'अनुशंसित',
    sinSalida: 'इंटरनेट नहीं',
    elegir: 'यह कंप्यूटर कई नेटवर्क से जुड़ा है। वह नेटवर्क चुनें जिसमें फ़ोन भी है।',
    consejo:
      'फ़ोन उसी Wi-Fi नेटवर्क पर होना चाहिए जिस पर यह कंप्यूटर है (मोबाइल डेटा या गेस्ट नेटवर्क पर नहीं)। VPN के पते नहीं दिखाए जाते: फ़ोन उन तक नहीं पहुँच सकता।',
  },
  disco: {
    progreso: (hechas: number, total: number) => `${total} में से ${hechas} श्रेणियाँ जाँची गईं`,
    encontrado: (x: string) => `अब तक मिला: ${x}`,
    detenerYVer: 'रोकें और जो मिला उसे देखें',
    incompleto: 'खोज अधूरी है: अब तक जो मिला, वही दिखाया गया है। “सफ़ाई के और विकल्प” सब कुछ जाँचता है।',
  },
  sandbox: {
    intro:
      'Windows Sandbox आपके कंप्यूटर के भीतर एक अस्थायी Windows है: कोई इंस्टॉलर, स्क्रिप्ट या संदिग्ध फ़ाइल आज़माएँ, और इसे बंद करते ही अंदर जो कुछ हुआ वह सब मिट जाता है।',
    comprobar: 'फिर से जाँचें',
    comprobando: 'Windows Sandbox जाँचा जा रहा है…',
    estados: {
      disponible: 'उपयोग के लिए तैयार',
      'no-activada': 'सक्रिय नहीं है',
      'reinicio-pendiente': 'पुनः प्रारंभ करना बाकी है',
      'virtualizacion-apagada': 'वर्चुअलाइज़ेशन बंद है',
      'edicion-home': 'Windows Home में शामिल नहीं',
      'no-windows': 'केवल Windows पर',
    },
    motivos: {
      'no-windows': 'Windows Sandbox केवल Windows पर उपलब्ध है।',
      'edicion-home':
        'Windows Sandbox केवल Windows Pro, Enterprise और Education में आता है। आपके कंप्यूटर में Windows Home है, इसलिए इसे यहाँ सक्रिय नहीं किया जा सकता।',
      'no-activada':
        'Windows Sandbox आपके Windows में शामिल है, लेकिन यह सुविधा सक्रिय नहीं है। आप इसे टूल › Windows Sandbox से सक्रिय कर सकते हैं।',
      'reinicio-pendiente':
        'Windows Sandbox पहले से सक्रिय है: इसका उपयोग करने के लिए कंप्यूटर को पुनः प्रारंभ करना बाकी है।',
      'virtualizacion-apagada':
        'प्रोसेसर वर्चुअलाइज़ेशन BIOS/UEFI में बंद है, और Windows Sandbox को इसकी आवश्यकता है।',
    },
    irActivar: 'टूल में सक्रिय करें',
    homeTitulo: 'Windows Home में Windows Sandbox शामिल नहीं है',
    homeTexto:
      'Microsoft इसे केवल Windows Pro, Enterprise और Education में देता है। Home में सक्रिय करने के लिए कुछ नहीं है: इसे उपयोग करने के लिए आपको Windows Pro पर जाना होगा।',
    verHomeAPro: '“Home से Pro” देखें',
    activarTitulo: 'Windows Sandbox सक्रिय करें',
    activarIntro:
      'आपके Windows में यह शामिल है, लेकिन बंद है। WolfCore Dev इसे DISM से सक्रिय करता है, जो Windows का आधिकारिक टूल है: Windows एक बार व्यवस्थापक की अनुमति माँगेगा, और उसके बाद पुनः प्रारंभ करना होगा।',
    activar: 'Windows Sandbox सक्रिय करें',
    activando: 'सुविधा सक्रिय की जा रही है (कुछ मिनट लग सकते हैं)…',
    dlgTitulo: 'Windows Sandbox सक्रिय करें?',
    dlgOrden: 'व्यवस्थापक की अनुमति के साथ यह चलाया जाएगा:',
    dlgEfecto:
      'यह केवल “Windows Sandbox” सुविधा सक्रिय करता है; और कुछ नहीं बदलता। इसे उपयोग करने के लिए कंप्यूटर को पुनः प्रारंभ करना होगा, और पुनः प्रारंभ कभी अपने-आप नहीं होता।',
    dlgEntiendo: 'मैं समझता/समझती हूँ कि Windows व्यवस्थापक की अनुमति माँगेगा',
    dlgBoton: 'सक्रिय करें',
    resActivado: 'Windows Sandbox सक्रिय हो गया। इसका उपयोग शुरू करने के लिए कंप्यूटर को पुनः प्रारंभ करें।',
    resCancelado: 'व्यवस्थापक की अनुमति रद्द कर दी गई। कुछ भी नहीं बदला गया।',
    resTiempo: 'व्यवस्थापक की अनुमति का समय पर कोई उत्तर नहीं मिला। कुछ भी नहीं बदला गया।',
    resFallo: 'Windows सुविधा को सक्रिय नहीं कर सका। नीचे दिए गए चरण बताते हैं कि क्या हुआ।',
    reinicioTitulo: 'कंप्यूटर पुनः प्रारंभ करें',
    reinicioTexto:
      'Windows पुनः प्रारंभ होने पर Windows Sandbox की स्थापना पूरी करता है। पहले अपना काम सहेजें; फिर यहाँ लौटें: यह अपने-आप पहचान लिया जाएगा।',
    reiniciarAhora: 'अभी पुनः प्रारंभ करें',
    masTarde: 'बाद में',
    recordatorio: 'पुनः प्रारंभ करने के बाद इस टूल पर लौटें: Windows Sandbox तैयार होगा।',
    programado: 'कंप्यूटर एक मिनट में पुनः प्रारंभ होगा।',
    horaReinicio: 'पुनः प्रारंभ का समय:',
    cancelarReinicio: 'पुनः प्रारंभ रद्द करें',
    reinicioCancelado: 'पुनः प्रारंभ रद्द कर दिया गया।',
    dlgReinicioTitulo: 'कंप्यूटर अभी पुनः प्रारंभ करें?',
    dlgReinicioTexto:
      'कंप्यूटर 60 सेकंड में पुनः प्रारंभ होगा। अपना काम सहेजें; ऐसा होने से पहले आप यहीं से इसे रद्द कर सकते हैं।',
    dlgReinicioBoton: '60 सेकंड में पुनः प्रारंभ करें',
    virtTexto:
      'कंप्यूटर के BIOS/UEFI में वर्चुअलाइज़ेशन चालू करें (इसे आमतौर पर Intel VT-x, AMD-V या SVM कहा जाता है) और फिर से जाँचें।',
    usarTitulo: 'आप क्या खोलना चाहते हैं?',
    vacio: 'एक खाली Windows',
    vacioAyuda: 'आपके किसी भी फ़ोल्डर के बिना: कुछ भी शुरू से डाउनलोड करके आज़माने के लिए।',
    conCarpeta: 'आपके एक फ़ोल्डर के साथ',
    conCarpetaAyuda: 'फ़ोल्डर Sandbox के अंदर दिखता है; डिफ़ॉल्ट रूप से केवल-पढ़ने योग्य।',
    elegirCarpeta: 'फ़ोल्डर चुनें…',
    cambiarCarpeta: 'बदलें…',
    escritura: 'Sandbox को फ़ोल्डर बदलने की अनुमति दें',
    avisoEscritura:
      'लिखने की अनुमति होने पर, अंदर आप जो चलाएँगे वह आपके कंप्यूटर में उस फ़ोल्डर की फ़ाइलें बदल या मिटा सकता है। ज़रूरत न हो तो इसे केवल-पढ़ने योग्य ही रहने दें।',
    dondeEsta: 'अंदर, फ़ोल्डर डेस्कटॉप पर “Carpeta” नाम से दिखता है।',
    abrir: 'Windows Sandbox खोलें',
    faltaCarpeta: 'पहले फ़ोल्डर चुनें।',
    confirmarVacio: 'आपके किसी भी फ़ोल्डर के बिना एक अस्थायी Windows खुलेगा।',
    confirmarCarpeta: (carpeta: string) =>
      `फ़ोल्डर “${carpeta}” को केवल-पढ़ने योग्य रखते हुए एक अस्थायी Windows खुलेगा।`,
    confirmarCarpetaEscritura: (carpeta: string) =>
      `फ़ोल्डर “${carpeta}” को लिखने की अनुमति के साथ एक अस्थायी Windows खुलेगा: अंदर आप जो चलाएँगे वह इसे बदल सकेगा।`,
  },
  chat: {
    irAlFinal: 'अंत तक जाएँ',
    irAlFinalNuevos: (n: number) => (n === 1 ? 'अंत तक जाएँ: 1 नया संदेश' : `अंत तक जाएँ: ${n} नए संदेश`),
  },
};
