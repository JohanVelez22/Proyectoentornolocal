/** Textos de la ronda de avisos, reloj, chat y GitHub (17 de diciembre). */
import type { TextosR19 } from './es';

export const r19Hi: TextosR19 = {
  avisos: {
    filtrar: 'सूचनाएँ फ़िल्टर करें',
    todos: 'सभी',
    error: 'त्रुटियाँ',
    aviso: 'चेतावनियाँ',
    info: 'जानकारी',
    sinLeer: 'अपठित',
    nada: 'इस प्रकार की कोई सूचना नहीं है।',
  },
  tonos: {
    elegir: 'रिंगटोन चुनें',
    fuerte: 'तेज़',
    probar: 'सुनें',
    detener: 'रोकें',
  },
  hora: {
    formato: 'समय प्रारूप',
    formatoAyuda: 'पूरे प्रोग्राम में समय कैसे दिखे: 5:00 PM या 17:00।',
    automatico: 'स्वचालित',
    doce: '12 घंटे',
    veinticuatro: '24 घंटे',
    horas: 'घंटे',
    minutos: 'मिनट',
  },
  cercanos: {
    titulo: 'आने वाला',
    ver: 'एजेंडा में देखें',
    tarde: 'बाद में याद दिलाएँ',
    hora: 'समय आने तक न दिखाएँ',
    insistir: 'पहले से याद दिलाते रहें',
    insistirAyuda:
      'दो दिन पहले से, प्रोग्राम खोलने पर और केवल दिन में हर चार घंटे पर दिखता है, जब तक आप जवाब न दें या समय न आ जाए।',
    evento: 'इस कार्यक्रम की याद दिलाएँ',
    eventoAyuda: 'दो दिन पहले से और समय हो तो 1 घंटा और 10 मिनट पहले भी।',
  },
  bot: {
    reservado:
      'परियोजना की सुरक्षा के लिए यह जानकारी देने की अनुमति नहीं है। WolfCore Dev का कोई भी भाग कैसे इस्तेमाल करें, यह मैं खुशी से बताऊँगा।',
    esto: 'यह आपने दर्ज किया हुआ है:',
    nada: 'अभी कुछ दर्ज नहीं है।',
    mas: (n: number): string => `और ${n}`,
    abrir: 'खोलें',
    apagada: 'बंद',
    yaTieneAntes: 'बनाने से पहले मैंने देखा कि आपके पास पहले से क्या है, और एक बहुत मिलती-जुलती चीज़ है:',
    yaTiene: 'पहले से मौजूद',
    deTodosModos: 'फिर भी बनाएँ',
    yaEnMarcha: 'यह पहले से चल रहा है।',
    yaDetenido: 'यह पहले से रुका हुआ है।',
    alModelo: 'यह नहीं: मॉडल को भेजें',
  },
  chat: {
    guardarTodos: (n: number): string => `सभी ${n} फ़ाइलें सहेजें`,
    guardarTodosAyuda: 'एक फ़ोल्डर चुनें: सभी अपने नाम से सहेजी जाएँगी और कुछ भी बदला नहीं जाएगा।',
    guardados: (n: number): string => `${n} फ़ाइलें सहेजी गईं`,
    guardarRespuesta: 'इस रूप में सहेजें…',
    guardado: 'सहेजा गया',
    formatos: {
      docx: 'Word दस्तावेज़',
      pdf: 'PDF',
      xlsx: 'Excel (तालिकाएँ)',
      html: 'वेब पेज (HTML)',
      md: 'Markdown',
    },
  },
  githubFicha: {
    nombre: 'GitHub',
    descripcion:
      'साइट खोले बिना अपने रिपॉज़िटरी के स्टार, रिपोर्ट की गई समस्याएँ, टिप्पणियाँ, बदलाव, शाखाएँ और डाउनलोड देखें।',
  },
  github: {
    conectar:
      'अपने रिपॉज़िटरी का हाल देखने के लिए खाता जोड़ें। केवल पढ़ा जाता है: आपकी पुष्टि के बिना कुछ प्रकाशित नहीं होता।',
    buscar: 'रिपॉज़िटरी खोजें',
    seguir: 'फ़ॉलो करें',
    seguirAyuda: 'कोई भी रिपॉज़िटरी फ़ॉलो करें: मालिक/नाम लिखें या पता चिपकाएँ।',
    dejar: 'अनफ़ॉलो करें',
    siguiendo: 'फ़ॉलो कर रहे हैं',
    perdido: (repo: string): string =>
      `GitHub को ${repo} अब नहीं मिल रहा: नाम बदला, निजी किया या हटाया गया हो सकता है।`,
    vacio: 'अभी कोई रिपॉज़िटरी नहीं है। प्रोजेक्ट से प्रकाशित करें या किसी को फ़ॉलो करें।',
    volver: 'सभी रिपॉज़िटरी',
    privado: 'निजी',
    publico: 'सार्वजनिक',
    abrir: 'GitHub पर खोलें',
    consultado: (cuando: string): string => `जाँचा गया: ${cuando}`,
    cifras: {
      estrellas: 'स्टार',
      descargas: 'डाउनलोड',
      problemas: 'खुली समस्याएँ',
      propuestas: 'खुले प्रस्ताव',
      copias: 'प्रतियाँ (फ़ोर्क)',
      observadores: 'देखने वाले',
      visitas: 'विज़िट (14 दिन)',
    },
    visitantes: (n: number): string => `${n} अलग लोग`,
    pestanas: {
      conversaciones: 'समस्याएँ और प्रस्ताव',
      cambios: 'बदलाव',
      ramas: 'शाखाएँ',
      versiones: 'संस्करण',
      estrellas: 'नए स्टार',
    },
    filtro: {
      titulo: 'क्या दिखाएँ',
      abiertos: 'खुले',
      cerrados: 'बंद',
      todos: 'सभी',
    },
    tipo: {
      problema: 'समस्या',
      propuesta: 'प्रस्ताव',
    },
    estado: {
      abierto: 'खुला',
      cerrado: 'बंद',
      fusionado: 'शामिल किया गया',
    },
    sinConversaciones: 'यहाँ कुछ नहीं: किसी ने ऐसा कुछ रिपोर्ट नहीं किया।',
    sinVersiones: 'इस रिपॉज़िटरी ने कोई संस्करण प्रकाशित नहीं किया।',
    sinEstrellas: 'अभी किसी ने स्टार नहीं दिया, या GitHub नहीं दिखाता कि किसने।',
    principal: 'मुख्य',
    previa: 'परीक्षण',
    descargas: (n: string): string => `${n} डाउनलोड`,
    comentarios: (n: number): string => `${n} टिप्पणियाँ`,
    anteriores: (n: number): string => `${n} पुरानी टिप्पणियाँ हैं: उन्हें GitHub पर देखें।`,
    sinTexto: 'कोई विवरण नहीं।',
    responder: 'आपका उत्तर',
    publicar: 'उत्तर प्रकाशित करें',
    confirmar: (repo: string, usuario: string): string =>
      `यह ${repo} पर आपके खाते (${usuario}) से प्रकाशित होगा और रिपॉज़िटरी देखने वाला हर व्यक्ति इसे देख सकेगा।`,
    publicada: 'उत्तर प्रकाशित हुआ',
    bloqueada: 'इस बातचीत में टिप्पणियाँ बंद हैं।',
    verTodo: 'स्टार, शाखाएँ और संस्करण देखें',
    deOtros: 'GitHub पर दूसरों का लिखा जस का तस दिखता है; कुछ भी अपने आप नहीं खुलता।',
    archivos: 'फ़ाइलें',
  },
  ia: {
    pensar: 'ज़्यादा सोचें',
    pensarSi:
      'ज़्यादा सोचें चालू है: मॉडल जवाब देने से पहले तर्क करता है और ज़्यादा समय लेता है। सीधे जवाब के लिए क्लिक करें।',
    pensarNo: 'मॉडल सीधे जवाब देता है (सबसे तेज़)। मुश्किल सवालों पर ज़्यादा सोचने के लिए क्लिक करें।',
    masModelos: 'और मॉडल',
    claveGratis: 'मुफ़्त कुंजी इस्तेमाल करें…',
    respaldo: (p: string): string => `${p} जवाब नहीं दे सका, इसलिए इस कंप्यूटर के मॉडल ने जवाब दिया।`,
    suscripcion: (donde: string): string =>
      `पहले से Claude, ChatGPT या Gemini का भुगतान करते हैं? वे सदस्यताएँ ${donde} में उनके आधिकारिक प्रोग्राम के साथ चलती हैं। चैट और सहायक API कुंजियाँ (कुछ मुफ़्त) या इस कंप्यूटर का मॉडल इस्तेमाल करते हैं।`,
    supertonic: (i: string): string => `4 आवाज़ें, भाषाएँ: ${i}। Kokoro के आधे से भी कम आकार और ज़्यादा तेज़।`,
    geminiGratis:
      'Google AI Studio कुंजी से बहुत स्वाभाविक आवाज़ें मुफ़्त, दैनिक सीमा के साथ। मुफ़्त स्तर पर Google अपने उत्पाद सुधारने के लिए टेक्स्ट का उपयोग कर सकता है।',
    lecturaIntro:
      'डिफ़ॉल्ट रूप से जवाब इसी कंप्यूटर पर पढ़े जाते हैं। अगर आप Google Gemini (अपनी कुंजी से मुफ़्त), OpenAI या किसी अन्य संगत प्रदाता की आवाज़ चाहते हैं, तो उसे यहाँ चुनें। Telegram बॉट इसी कंप्यूटर की आवाज़ों से जवाब देता रहेगा।',
    lecturaSinProveedor:
      'आवाज़ वाला कोई प्रदाता नहीं है। Google Gemini (AI Studio कुंजी से मुफ़्त), OpenAI या /audio/speech देने वाला कोई संगत प्रदाता जोड़ें।',
    lecturaAgregar:
      'Google Gemini में मुफ़्त आवाज़ें हैं और OpenAI अपनी (gpt-4o-mini-tts) देता है: «प्रदाता जोड़ें» में इनमें से एक चुनें।',
  },
};
