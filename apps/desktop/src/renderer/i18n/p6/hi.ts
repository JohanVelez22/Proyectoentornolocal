import type { TextosP6 } from './es';

/** “लोकल AI तैयार करें”, P6 (hi). `es.ts` जैसा ही ढाँचा। */
export const p6Hi: TextosP6 = {
  titulo: 'लोकल AI तैयार करें',
  intro:
    'Zen-Pas और चैट इंटरनेट पर कुछ भी भेजे बिना आपके कंप्यूटर से ही जवाब दे सकते हैं। यह गाइड Ollama इंस्टॉल करती है, आपके कंप्यूटर के लिए उपयुक्त मॉडल डाउनलोड करती है और उन्हें तैयार रखती है। जब तक आप न कहें, कुछ भी डाउनलोड नहीं होता।',
  abrir: 'लोकल AI तैयार करें',
  abrirDetalle: 'छह चरणों की गाइड: Ollama इंस्टॉल करें, अपने कंप्यूटर के अनुसार मॉडल चुनें और उन्हें आज़माएँ।',
  ahoraNo: 'अभी नहीं',
  ahoraNoDetalle: 'आप AI › लोकल मॉडल में कभी भी इस गाइड पर लौट सकते हैं।',
  terminar: 'समाप्त करें',
  cargando: 'आपका कंप्यूटर पढ़ा जा रहा है…',
  errorLeer: 'आपका कंप्यूटर पढ़ा नहीं जा सका। “फिर से जाँचें” दबाएँ।',
  completo: 'लोकल AI तैयार है। Zen-Pas और चैट अब आपके कंप्यूटर से बाहर गए बिना जवाब दे सकते हैं।',
  instalar: {
    titulo: 'Ollama इंस्टॉल करें',
    explicacion:
      'Ollama वह मुफ़्त प्रोग्राम है जो आपके कंप्यूटर पर मॉडल चलाता है। यह WolfCore Dev के फ़ोल्डर में सहेजा जाता है और कुछ और नहीं बदलता।',
    hecho: (version: string) => `Ollama ${version} इंस्टॉल हो गया`,
    hechoSinVersion: 'Ollama इंस्टॉल हो गया',
    hechoExterno: 'आपके कंप्यूटर पर पहले से मौजूद Ollama इस्तेमाल हो रहा है',
    accion: 'Ollama इंस्टॉल करें',
    huella: (version: string) =>
      `Ollama ${version} उसके आधिकारिक पेज से डाउनलोड होता है और इस्तेमाल से पहले उसका SHA-256 चेकसम जाँचा जाता है।`,
    sinHuella:
      'इस समय प्रकाशित SHA-256 चेकसम वाला Ollama का कोई संस्करण नहीं है, इसलिए इसे इस गाइड से इंस्टॉल नहीं किया जाता। आप इसे सेवाएँ में देख सकते हैं।',
    irServicios: 'सेवाएँ खोलें',
    fallo: 'Ollama इंस्टॉल नहीं हो सका। अपना इंटरनेट कनेक्शन जाँचें और फिर से कोशिश करें।',
  },
  iniciar: {
    titulo: 'Ollama शुरू करें',
    explicacion:
      'मॉडल डाउनलोड और इस्तेमाल करने के लिए Ollama चालू होना चाहिए। यह केवल इसी कंप्यूटर (127.0.0.1) पर सुनता है।',
    hecho: 'Ollama चालू है',
    hechoExterno: 'आपका Ollama पहले से चालू है',
    accion: 'Ollama शुरू करें',
    fallo: 'Ollama शुरू नहीं हुआ। क्या हुआ यह देखने के लिए सेवाएँ खोलें और फिर से कोशिश करें।',
  },
  elegir: {
    titulo: 'मॉडल चुनें',
    explicacion:
      'आपके कंप्यूटर की मेमोरी के अनुसार एक स्तर सुझाया जाता है। आप स्तर बदल सकते हैं या जो नहीं चाहिए उसका निशान हटा सकते हैं।',
    hecho: (n: number, tam: string) => `डाउनलोड के लिए ${n} मॉडल · ${tam}`,
    hechoNada: 'मॉडल पहले से डाउनलोड हैं',
    niveles: {
      ligero: {
        nombre: 'हल्का',
        porQue: '8 GB RAM वाले कंप्यूटरों के लिए: सरल सवालों के तेज़ जवाब।',
      },
      equilibrado: {
        nombre: 'संतुलित',
        porQue: '16 GB RAM या 8 GB के ग्राफ़िक्स कार्ड के लिए: गुणवत्ता और गति का अच्छा संतुलन।',
      },
      potente: {
        nombre: 'शक्तिशाली',
        porQue: '32 GB RAM या 16 GB के ग्राफ़िक्स कार्ड के लिए: सबसे अच्छे जवाब, पर ज़्यादा जगह लेता है।',
      },
    },
    nivelesGrupo: 'स्तर',
    ocupa: (tam: string) => `${tam} जगह लेता है।`,
    yaTodo: 'यह आपके पास पहले से डाउनलोड है।',
    recomendado: 'सुझाया गया',
    noCabe: (ram: number, vram: number, tiene: string) =>
      `${ram} GB RAM या ${vram} GB का ग्राफ़िक्स कार्ड चाहिए; आपके कंप्यूटर में ${tiene} है।`,
    noCabeSinTarjeta: (ram: number, tiene: string) =>
      `${ram} GB RAM चाहिए; आपके कंप्यूटर में ${tiene} है।`,
    ramDe: (ram: string) => `${ram} RAM`,
    ramYTarjeta: (ram: string, vram: string) => `${ram} RAM और ${vram} का ग्राफ़िक्स कार्ड`,
    memoriaDesconocida: 'ऐसी मेमोरी जो पढ़ी नहीं जा सकी',
    motivo: {
      vram: (nivel: string, vram: string) =>
        `${nivel} स्तर सुझाया गया है क्योंकि आपके ग्राफ़िक्स कार्ड में ${vram} मेमोरी है।`,
      ram: (nivel: string, ram: string) =>
        `${nivel} स्तर सुझाया गया है क्योंकि आपके कंप्यूटर में ${ram} RAM है।`,
      insuficiente:
        'आपके कंप्यूटर में इतनी मेमोरी नहीं है कि लोकल मॉडल अच्छी तरह जवाब दे सके: कम से कम 8 GB RAM चाहिए।',
      desconocido:
        'आपके कंप्यूटर की मेमोरी पढ़ी नहीं जा सकी, इसलिए कोई स्तर नहीं सुझाया गया। आप मॉडल हाथ से चुन सकते हैं।',
    },
    nube: 'आप Zen-Pas और चैट को क्लाउड प्रदाता के साथ इस्तेमाल कर सकते हैं: केवल एक कुंजी चाहिए।',
    irNube: 'AI › क्लाउड खोलें',
    modelos: 'इस स्तर के मॉडल',
    usos: { chat: 'बातचीत', codigo: 'प्रोग्रामिंग', incrustaciones: 'दस्तावेज़ों में खोज' },
    idiomas: { multilingue: 'कई भाषाएँ', ingles: 'अंग्रेज़ी में सबसे अच्छा' },
    alternativa: 'दूसरा विकल्प',
    yaDescargado: 'पहले से डाउनलोड',
    noCabeModelo: (ram: number) => `${ram} GB RAM माँगता है: धीमा चलेगा या लोड नहीं होगा`,
    descarga: (tam: string, necesario: string) => `डाउनलोड: ${tam}। ज़रूरी ख़ाली जगह: ${necesario}।`,
    libre: (libre: string) => `मॉडलों की डिस्क पर ख़ाली: ${libre}।`,
    libreDesconocido: 'मॉडलों की डिस्क की ख़ाली जगह पढ़ी नहीं जा सकी।',
    sinDisco: 'पर्याप्त जगह नहीं है। किसी मॉडल का निशान हटाएँ या डिस्क पर जगह ख़ाली करें।',
    sinChat: 'बातचीत के लिए कम से कम एक मॉडल चुनें।',
    sinNivel: 'पहले एक स्तर चुनें।',
    confirmar: 'यह चयन इस्तेमाल करें',
    cambiar: 'चयन बदलें',
    aMano: 'मॉडल हाथ से चुनें',
    externo:
      'जो Ollama जवाब दे रहा है वह WolfCore Dev का नहीं है और उसके मॉडल वही प्रोग्राम सँभालता है। यहाँ से डाउनलोड करने के लिए सेवाएँ में WolfCore Dev का Ollama इंस्टॉल करके शुरू करें।',
  },
  descargar: {
    titulo: 'मॉडल डाउनलोड करें',
    explicacion:
      'ये Ollama की आधिकारिक लाइब्रेरी से एक-एक करके डाउनलोड होते हैं। इस बीच आप ऐप्लिकेशन इस्तेमाल करते रह सकते हैं।',
    hecho: (n: number) => `${n} मॉडल तैयार`,
    accion: (tam: string) => `${tam} डाउनलोड करें`,
    continuar: 'डाउनलोड जारी रखें',
    cancelar: 'डाउनलोड रद्द करें',
    estados: {
      cola: 'कतार में',
      descargando: 'डाउनलोड हो रहा है',
      listo: 'डाउनलोड हो गया',
      cancelado: 'रद्द किया गया',
      error: 'डाउनलोड नहीं हो सका',
    },
    avance: (hecho: string, total: string) => `${total} में से ${hecho}`,
    progresoDe: (modelo: string) => `${modelo} का डाउनलोड`,
    fallo:
      'कोई डाउनलोड पूरा नहीं हुआ। जो डाउनलोड हो चुका है वह सुरक्षित है: जहाँ रुका था वहीं से जारी रखने के लिए फिर से कोशिश करें।',
  },
  asignar: {
    titulo: 'मॉडल सौंपें',
    explicacion:
      'चुनें कि ऐप्लिकेशन का हर हिस्सा कौन-सा मॉडल इस्तेमाल करे। बाद में आप इसे हर एक के मॉडल चयनकर्ता में बदल सकते हैं।',
    zenpas: 'Zen-Pas (सहायक)',
    chat: 'चैट',
    incrustaciones: 'दस्तावेज़ों में खोज',
    ninguno: 'कोई नहीं',
    notaIncrustaciones: 'यह आपके दस्तावेज़ों में खोज के लिए चुना रहता है; बातचीत के काम नहीं आता।',
    accion: 'ये मॉडल इस्तेमाल करें',
    sinModelo: 'Zen-Pas के लिए एक मॉडल और चैट के लिए दूसरा चुनें।',
    hecho: (zenpas: string, chat: string) => `Zen-Pas: ${zenpas} · चैट: ${chat}`,
  },
  probar: {
    titulo: 'आज़माएँ',
    explicacion:
      'यह जाँचने के लिए एक छोटा सवाल कि मॉडल आपके कंप्यूटर पर जवाब देता है। पहली बार ज़्यादा समय लगता है क्योंकि मॉडल मेमोरी में लोड होता है।',
    pregunta: 'एक ही वाक्य में जवाब दें: वेब सर्वर क्या होता है?',
    laPregunta: 'सवाल',
    accion: 'परीक्षण करें',
    repetir: 'परीक्षण दोहराएँ',
    pensando: 'मॉडल जवाब दे रहा है…',
    respuesta: 'जवाब',
    hecho: (modelo: string, segundos: string) => `${modelo} ने ${segundos} सेकंड में जवाब दिया`,
    fallo: 'मॉडल ने जवाब नहीं दिया। जाँचें कि Ollama अब भी चालू है और फिर से कोशिश करें।',
  },
};
