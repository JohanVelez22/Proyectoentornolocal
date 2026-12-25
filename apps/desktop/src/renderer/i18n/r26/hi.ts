/* Textos de «Recorridos» (R26): pruebas funcionales que se reproducen contra el sitio local. */
import type { TextosR26 } from './es';

export const r26Hi: TextosR26 = {
  recorridos: {
    noMientrasCorre: 'जब कोई प्रवाह चल रहा हो तो हटाया नहीं जा सकता।',
    paraguas: {
      titulo: 'प्रोजेक्ट जाँचें',
      funcionamiento: 'कार्यप्रणाली',
      seguridad: 'सुरक्षा',
    },
    titulo: 'यात्राएँ',
    intro:
      'ऐसे परीक्षण जो आपकी लोकल साइट पर वैसे ही चलते हैं जैसे कोई व्यक्ति करता: हर चरण एक स्क्रीनशॉट छोड़ता है और अगर कुछ विफल हो, तो हम बताते हैं कि किस चरण पर और उसे कैसे ठीक करें।',
    aviso:
      'ये केवल प्रोजेक्ट की लोकल साइट के विरुद्ध चलते हैं। परीक्षण क्रेडेंशियल अलग से एन्क्रिप्ट करके सहेजे जाते हैं, कभी भी यात्रा की फ़ाइल के अंदर नहीं।',
    sinRecorridos: 'इस प्रोजेक्ट में अभी तक कोई यात्रा नहीं है।',
    sinRecorridosNota:
      'एक बनाएँ या उसे AI को बताएँ। इन्हें .wolfcore/recorridos के भीतर पठनीय .md फ़ाइलों के रूप में सहेजा जाता है, ताकि आप इन्हें अपने प्रोजेक्ट के साथ वर्शन कर सकें।',
    paso: 'चरण',
    pasos: 'चरण',
    noSePudoLeer: 'यह यात्रा पढ़ी नहीं जा सकी',
    correr: 'चलाएँ',
    correrTodos: 'सभी चलाएँ',
    nuevo: 'नई यात्रा',
    generarIa: 'AI से बनाएँ',
    probarIa: 'AI से परखें',
    ia: {
      describe: 'जिस प्रवाह का परीक्षण करना है उसे सामान्य भाषा में बताएं',
      marcador: 'उदाहरण: /login पर जाएँ, ईमेल और पासवर्ड लिखें, «साइन इन» दबाएँ और जाँचें कि «डैशबोर्ड» दिखे।',
      generar: 'प्रवाह बनाएँ',
      generado: 'प्रवाह बन गया। इसे देखें और आज़माएँ।',
      errorGenerar: 'प्रवाह नहीं बन सका। इसे अधिक विस्तार से बताने का प्रयास करें।',
    },
    detener: 'रोकें',
    borrar: 'मिटाएँ',
    confirmarBorrar: 'यात्रा «{nombre}» मिटाएँ? इसके परीक्षण क्रेडेंशियल भी मिटा दिए जाएँगे।',
    corriendo: '«{nombre}» चल रही है…',
    pasoActual: 'चरण {n}',
    exito: 'सभी चरण पास हो गए।',
    falloEn: 'चरण {n} पर विफल हुआ।',
    rechazado: 'चलाया नहीं जा सका: {motivo}',
    comoArreglar: 'इसे कैसे ठीक करें',
    descripcionPaso: {
      ir: '{ruta} पर जाएँ',
      pulsar: '«{objetivo}» पर क्लिक करें',
      escribir: '«{campo}» में लिखें',
      escribirSecreto: '«{campo}» में एक परीक्षण क्रेडेंशियल लिखें',
      verTexto: 'जाँचें कि «{texto}» दिखाई देता है',
      verEstado: 'प्रतिक्रिया कोड {codigo} जाँचें',
      esperar: '{ms} ms प्रतीक्षा करें',
    },
    evidenciaTitulo: 'स्क्रीनशॉट',
    borrarCapturas: 'स्क्रीनशॉट मिटाएँ',
    capturasBorradas: 'स्क्रीनशॉट मिटा दिए गए।',
    copiarInforme: 'रिपोर्ट कॉपी करें',
    informeCopiado: 'रिपोर्ट कॉपी हो गई।',
    nombreNuevo: 'नई यात्रा',
    nuevoCreado: 'यात्रा बन गई। चरण जोड़ने के लिए इसे .wolfcore/recorridos में संपादित करें।',
    iaProximamente: 'यात्राओं के लिए AI सहायता इसी संस्करण में आ रही है।',
  },
};
