import type { TextosQ11 } from './es';

/** Ronda Q11 (hi): modo «Hablar», regla del Chat y guardar código. Misma forma que `es.ts`. */
export const q11Hi: TextosQ11 = {
  hablar: {
    boton: 'बोलें',
    abrir: 'आवाज़ से बातचीत',
    parar: 'रोकें',
    pararAyuda: 'आवाज़ वाली बातचीत समाप्त करें (Esc)',
    region: 'आवाज़ वाली बातचीत',
    estados: {
      escuchando: 'सुन रहा है…',
      transcribiendo: 'लिख रहा है…',
      pensando: 'सोच रहा है…',
      hablando: 'बोल रहा है…',
    },
    pistas: {
      escuchando: 'जब चाहें बोलें; आपके रुकने पर भेज दिया जाएगा।',
      transcribiendo: 'आपकी आवाज़ को टेक्स्ट में बदला जा रहा है।',
      pensando: 'उत्तर तैयार हो रहा है। बीच में रोकने के लिए बोलें।',
      hablando: 'बीच में रोकने के लिए बोलें।',
    },
    manosLibres: 'हैंड्स-फ़्री',
    manosLibresAyuda: 'उत्तर खत्म होने पर अपने आप फिर से सुनता है।',
    nivel: 'माइक्रोफ़ोन स्तर',
    noEntendido: 'मैं समझ नहीं पाया। कृपया फिर से कहें।',
    detenido: {
      silencio: 'कुछ देर तक कुछ सुनाई नहीं दिया, इसलिए सुनना बंद कर दिया।',
      microfono: 'माइक्रोफ़ोन का उपयोग नहीं हो सका। जाँचें कि वह जुड़ा है और Windows इसकी अनुमति देता है।',
      pausa: 'स्क्रीन पर सूचना देखें और फिर से बोलें दबाएँ।',
      error: 'एक त्रुटि के कारण आवाज़ वाली बातचीत रुक गई।',
    },
    sinTranscripcionTitulo: 'आवाज़ से टेक्स्ट उपलब्ध नहीं है',
    sinTranscripcionTexto:
      'सहायक से बात करने के लिए आपकी आवाज़ को टेक्स्ट में बदलना ज़रूरी है। इसे AI › आवाज़ में सेट करें; स्थानीय मॉडल के साथ यह इंटरनेट के बिना चलता है।',
    configurar: 'आवाज़ से टेक्स्ट सेट करें',
    vozSistema: 'उत्तर सिस्टम की आवाज़ में मिलेगा। अधिक स्वाभाविक आवाज़ के लिए AI › आवाज़ में न्यूरल आवाज़ चुनें।',
    soloTexto: 'इस कंप्यूटर में ज़ोर से पढ़ने के लिए कोई आवाज़ नहीं है: उत्तर केवल स्क्रीन पर दिखेगा।',
    cerrar: 'बंद करें',
  },
  chat: {
    fueraDeNormas: 'यह प्रश्न चैट के नियमों से बाहर है। WolfCore Dev में मदद के लिए Zen-Pas से पूछें।',
    abrirZenPas: 'Zen-Pas खोलें',
    guardarArchivo: 'फ़ाइल के रूप में सहेजें',
    guardarArchivoAyuda: 'इस कोड को अपने कंप्यूटर की एक फ़ाइल में सहेजें',
    archivoGuardado: 'फ़ाइल सहेजी गई।',
    pegarAyuda: 'Ctrl+V से स्क्रीनशॉट चिपकाएँ या फ़ाइलें बातचीत में खींचें।',
  },
};
