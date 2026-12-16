import type { TextosP7 } from './es';

/** P7 (hi). Misma forma que `es.ts`. */
export const p7Hi: TextosP7 = {
  codigos: {
    'herramientas.juego_solucion_bloqueada':
      'हल {intentos} प्रयासों के बाद दिखाया जाता है। पहले आप संकेत माँग सकते हैं।',
    'herramientas.juego_sin_confirmar': 'प्रगति मिटाने से पहले पुष्टि करें: इसे वापस नहीं किया जा सकता।',
  },
  ui: {
    modos: {
      editor: 'मुक्त संपादक',
      guiados: 'निर्देशित चुनौतियाँ',
      repaso: 'त्वरित पुनरावृत्ति',
    },
    editor: {
      sqlAyuda:
        'SQL मेमोरी में बने अस्थायी SQLite डेटाबेस पर चलता है, आपके असली डेटाबेस पर कभी नहीं। यदि तालिकाएँ चाहिए, तो उन्हें «मानक इनपुट» में बनाएँ।',
      goAyuda: 'Go चलने से पहले कंपाइल होता है: पहली बार अधिक समय लग सकता है।',
      compilacion: 'प्रोग्राम कंपाइल नहीं हुआ। कंपाइलर ने यह बताया:',
      instalar: 'इंस्टॉल करें',
      faltaSql:
        'SQL उस SQLite का उपयोग करता है जो Python के साथ आता है। इसका उपयोग करने के लिए Python इंस्टॉल करें।',
      faltaBash:
        'Bash WolfCore Dev से इंस्टॉल नहीं होता: यह Git for Windows (git-scm.com) के साथ आता है। इसे इंस्टॉल करें और यह टूल फिर से खोलें।',
    },
    intro:
      'ऐसा प्रोग्राम लिखें जो इनपुट पढ़े और उत्तर लिखे। यह इस कंप्यूटर पर चुनौती के हर परीक्षण के साथ चलता है और इसके आउटपुट की तुलना अपेक्षित आउटपुट से की जाती है।',
    marcador: {
      aria: 'आपकी प्रगति',
      puntos: 'अंक',
      racha: 'लगातार दिन',
      mejor: 'सर्वश्रेष्ठ: {n}',
      retos: 'हल की गई चुनौतियाँ',
      de: '{b} में से {a}',
      insignias: 'बैज',
      faltan: '{rango} तक {n} अंक शेष',
      rangoMaximo: 'सर्वोच्च रैंक प्राप्त',
    },
    rangos: ['प्रशिक्षु', 'अभ्यासी', 'सक्षम', 'उन्नत', 'माहिर'],
    sonido: 'चुनौती हल होने पर ध्वनि',
    reiniciar: {
      boton: 'प्रगति मिटाएँ',
      titulo: 'पूरी प्रगति मिटाएँ?',
      texto:
        'अंक, लगातार दिनों का रिकॉर्ड, बैज और हल की गई चुनौतियाँ मिट जाएँगी। इसे वापस नहीं किया जा सकता।',
      confirmar: 'प्रगति मिटाएँ',
      cancelar: 'रद्द करें',
      hecho: 'प्रगति मिटा दी गई।',
      motivo: 'मिटाने के लिए अभी कोई प्रगति नहीं है।',
    },
    mapa: {
      lenguajes: 'भाषा',
      aria: '{lenguaje} की चुनौतियाँ',
      niveles: {
        n1: 'बुनियादी',
        n2: 'मध्यम',
        n3: 'उन्नत',
      },
      estados: {
        superado: 'हल हो चुकी',
        abierto: 'उपलब्ध',
        bloqueado: 'बंद',
      },
      nodo: 'चुनौती {n}: {titulo}। {estado}',
      sinInstalar: 'इंस्टॉल नहीं है',
    },
    reto: {
      cabecera: 'चुनौती {n} · {nivel}',
      puntos: '{n} अंक',
      enIngles: 'यह विवरण अभी आपकी भाषा में अनूदित नहीं है: इसे अंग्रेज़ी में दिखाया जा रहा है।',
      ejemplos: 'उदाहरण',
      datos: 'नमूना डेटा',
      entrada: 'इनपुट',
      esperado: 'अपेक्षित आउटपुट',
      obtenido: 'आपका आउटपुट',
      sinSalida: '(कुछ नहीं)',
      editorAria: 'चुनौती का कोड',
      comprobar: 'जाँचें',
      comprobando: 'जाँच हो रही है…',
      detener: 'रोकें',
      restablecer: 'कोड रीसेट करें',
      pista: 'संकेत माँगें ({total} में से {n})',
      sinPistas: 'आप इस चुनौती के सभी संकेत देख चुके हैं।',
      pistaTitulo: 'संकेत {n}',
      pistaCoste: 'हर संकेत चुनौती के 20% अंक घटाता है।',
      verSolucion: 'हल देखें',
      solucion: 'हल',
      solucionMotivo: '{n} प्रयासों के बाद उपलब्ध।',
      solucionCoste: 'यदि आप चुनौती हल करने से पहले हल देखते हैं, तो उसके केवल 10% अंक मिलेंगे।',
      usarSolucion: 'संपादक में कॉपी करें',
      vacio: 'जाँचने से पहले अपना कोड लिखें।',
      instaleMotivo: 'इस चुनौती को जाँचने के लिए {lenguaje} इंस्टॉल करें।',
      atajo: 'Ctrl+Enter से जाँचें',
      siguiente: 'अगली चुनौती',
      bloqueado: 'इसे खोलने के लिए पिछली चुनौतियों में से एक हल करें।',
    },
    resultado: {
      resumen: '{b} में से {a} परीक्षण सफल',
      superado: 'चुनौती हल हुई',
      ganados: '+{n} अंक',
      yaSuperado: 'आप यह चुनौती पहले ही हल कर चुके हैं: अंक दोबारा नहीं जुड़ते।',
      compilacion: 'प्रोग्राम कंपाइल नहीं हुआ',
      detenido: 'जाँच रोक दी गई। इसे प्रयास नहीं गिना जाता।',
      prueba: 'परीक्षण {n}',
      oculta: 'छिपा हुआ',
      estados: {
        pasa: 'सही',
        falla: 'आउटपुट अलग है',
        error: 'त्रुटि के साथ समाप्त',
        plazo: 'समय समाप्त',
        detenido: 'रोका गया',
        sin_ejecutar: 'नहीं चला',
      },
      error: 'त्रुटि',
      ocultaAyuda: 'छिपे हुए परीक्षण अपना डेटा नहीं दिखाते: विवरण के सीमांत मामलों की समीक्षा करें।',
      nuevaInsignia: 'नया बैज: {nombre}',
      subeRango: 'नई रैंक: {nombre}',
    },
    insignias: {
      titulo: 'बैज',
      obtenida: 'प्राप्त',
      pendiente: 'शेष',
      lista: {
        primerReto: {
          nombre: 'पहला कदम',
          como: 'अपनी पहली चुनौती हल करें।',
        },
        sinPistas: {
          nombre: 'बिना मदद',
          como: 'संकेत माँगे बिना 5 चुनौतियाँ हल करें।',
        },
        alPrimero: {
          nombre: 'पहली बार में',
          como: 'पहले प्रयास में 3 चुनौतियाँ हल करें।',
        },
        dificil: {
          nombre: 'बड़ी चुनौती',
          como: 'हल देखे बिना एक उन्नत चुनौती हल करें।',
        },
        poliglota: {
          nombre: 'बहुभाषी',
          como: '3 अलग-अलग भाषाओं में चुनौतियाँ हल करें।',
        },
        lenguajeCompleto: {
          nombre: 'पूरा नक्शा',
          como: 'किसी एक भाषा की सभी चुनौतियाँ हल करें।',
        },
        racha3: {
          nombre: 'निरंतरता',
          como: 'लगातार 3 दिन चुनौतियाँ हल करें।',
        },
        racha7: {
          nombre: 'पूरा सप्ताह',
          como: 'लगातार 7 दिन चुनौतियाँ हल करें।',
        },
        puntos100: {
          nombre: '100 अंक',
          como: '100 अंक तक पहुँचें।',
        },
        puntos300: {
          nombre: '300 अंक',
          como: '300 अंक तक पहुँचें।',
        },
      },
    },
    cargando: 'चुनौतियाँ लोड हो रही हैं…',
  },
};
