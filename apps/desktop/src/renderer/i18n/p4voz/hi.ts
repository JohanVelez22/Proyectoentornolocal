import type { TextosP4Voz } from './es';

/** P4a (hi). Misma forma que `es.ts`. */
export const p4vozHi: TextosP4Voz = {
  lista: {
    titulo: 'सभी आवाज़ें',
    intro:
      'इस कंप्यूटर की आवाज़ों और, यदि आप कोई प्रदाता सेट करते हैं, तो क्लाउड की आवाज़ों की एक ही सूची। प्रदाता, भाषा या ऑडियो बनने की जगह के अनुसार फ़िल्टर करें।',
    filtroProveedor: 'प्रदाता',
    filtroIdioma: 'भाषा',
    filtroOrigen: 'कहाँ बनता है',
    todosProveedores: 'सभी प्रदाता',
    todosIdiomas: 'सभी भाषाएँ',
    origenTodos: 'यह कंप्यूटर और क्लाउड',
    origenLocal: 'केवल इस कंप्यूटर पर',
    origenNube: 'केवल क्लाउड में',
    proveedores: {
      local: 'प्राकृतिक आवाज़ें (Kokoro और Piper)',
      windows: 'Windows की आवाज़ें',
      azure: 'Azure AI Speech',
      elevenlabs: 'ElevenLabs',
    },
    recomendada: 'अनुशंसित',
    recomendadaAyuda: 'इस भाषा के लिए उपलब्ध सबसे प्राकृतिक आवाज़।',
    variosIdiomas: 'कई भाषाएँ',
    generos: { f: 'महिला', m: 'पुरुष' },
    enEquipo: 'इस कंप्यूटर पर',
    enNube: 'क्लाउड',
    enNubeAyuda: 'पढ़ा जाने वाला पाठ इस कंप्यूटर से प्रदाता के पास जाता है।',
    escuchar: 'सुनें',
    detener: 'रोकें',
    usar: 'उपयोग करें',
    enUso: 'उपयोग में',
    falta: {
      programa: 'आवाज़ का प्रोग्राम नहीं है',
      descarga: 'अभी डाउनलोड नहीं हुई',
      configurar: '{proveedor} सेट नहीं है',
    },
    descargar: 'डाउनलोड करें',
    instalarPrograma: 'प्रोग्राम इंस्टॉल करें',
    configurar: 'सेट करें',
    vacia: 'इन फ़िल्टर से कोई आवाज़ मेल नहीं खाती।',
    mostrarMas: '{n} और दिखाएँ',
    actualizar: 'रीफ़्रेश करें',
    errorNube: '{proveedor} की आवाज़ें नहीं मिल सकीं: {motivo}',
    noSuena: 'ऑडियो नहीं चलाया जा सका।',
    sinVozLocal: {
      licencia:
        '{idioma} के लिए कोई स्थानीय आवाज़ नहीं है: मौजूदा आवाज़ों का लाइसेंस व्यावसायिक उपयोग की अनुमति नहीं देता। Windows की आवाज़ या किसी आवाज़ प्रदाता का उपयोग करें।',
      motor:
        '{idioma} के लिए कोई स्थानीय आवाज़ नहीं है: आवाज़ का प्रोग्राम अभी इसे ठीक से नहीं बोल पाता। Windows की आवाज़ या किसी आवाज़ प्रदाता का उपयोग करें।',
      ninguna:
        '{idioma} के लिए अभी ऐसी कोई स्थानीय आवाज़ नहीं है जो दी जा सके। Windows की आवाज़ या किसी आवाज़ प्रदाता का उपयोग करें।',
    },
    windowsNota:
      'Windows की आवाज़ें पहले से कंप्यूटर में हैं: कुछ डाउनलोड नहीं होता और कुछ बाहर नहीं जाता। नैरेटर की प्राकृतिक आवाज़ें नहीं दिखतीं क्योंकि Windows उन्हें दूसरे ऐप को नहीं देता।',
  },
  proveedores: {
    titulo: 'आवाज़ प्रदाता',
    intro: 'ये वैकल्पिक हैं। कोई भी सेट न हो तो सब कुछ इस कंप्यूटर की आवाज़ों से पढ़ा जाता है।',
    azureAyuda: 'अपने Azure AI Speech संसाधन का क्षेत्र और एक कुंजी उपयोग करें (उदाहरण के लिए eastus क्षेत्र)।',
    elevenAyuda: 'अपने ElevenLabs खाते की API कुंजी उपयोग करें।',
    region: 'क्षेत्र',
    clave: 'कुंजी',
    claveNueva: 'कुंजी यहाँ चिपकाएँ',
    claveGuardada: 'सहेजी और एन्क्रिप्ट की गई। बदलने के लिए दूसरी लिखें।',
    aviso:
      '{proveedor} की आवाज़ के साथ, पढ़ा जाने वाला पाठ {destino} को भेजा जाता है। पथ और कुंजी जैसी दिखने वाली चीज़ें नहीं भेजी जातीं। आपके खाते में शुल्क लग सकता है।',
    acepto: 'मैं समझता/समझती हूँ कि पाठ इस कंप्यूटर से बाहर जाता है',
    guardar: 'सहेजें',
    quitar: 'हटाएँ',
    confirmarQuitar: '{proveedor} हटाएँ और उसकी कुंजी इस कंप्यूटर से मिटाएँ?',
    guardado: '{proveedor} सहेजा गया।',
    quitado: '{proveedor} को उसकी कुंजी सहित हटा दिया गया।',
    estado: {
      listo: 'उपयोग के लिए तैयार',
      sinRegion: 'क्षेत्र नहीं है',
      sinClave: 'कुंजी नहीं है',
      sinAceptar: 'सूचना स्वीकार नहीं की गई',
      sinConfigurar: 'सेट नहीं है',
    },
    motivo: {
      region: 'अपने संसाधन का क्षेत्र लिखें।',
      regionForma: 'क्षेत्र छोटे अक्षरों में और बिना खाली जगह के लिखा जाता है, जैसे eastus।',
      clave: 'कुंजी चिपकाएँ।',
      aviso: 'सूचना का चेकबॉक्स चुनें।',
    },
  },
  grupos: { windows: 'Windows की आवाज़ें', azure: 'Azure AI Speech', elevenlabs: 'ElevenLabs' },
};
