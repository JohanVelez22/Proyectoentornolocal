import type { TextosInstalaciones } from './es';

export const instalacionesHi: TextosInstalaciones = {
  codigos: {
    'herramientas.instalacion_cancelada': 'व्यवस्थापक अनुमति रद्द कर दी गई: कुछ भी इंस्टॉल नहीं हुआ।',
    'ia.lmstudio_sin_cli':
      'LM Studio का lms टूल नहीं मिला: LM Studio को एक बार खोलें और फिर से कोशिश करें।',
    'ia.catalogo_sin_red': 'ऑनलाइन कैटलॉग नहीं पढ़ा जा सका: ऐप में पहले से मौजूद कैटलॉग ही इस्तेमाल हो रहा है।',
    'ia.catalogo_invalido':
      'ऑनलाइन कैटलॉग का उत्तर मान्य नहीं है या बहुत बड़ा है: उसे हटा दिया गया और ऐप में पहले से मौजूद कैटलॉग ही इस्तेमाल हो रहा है।',
    'ia.lmstudio_descarga_fallo': 'LM Studio मॉडल डाउनलोड नहीं कर सका (कोड {codigo})।',
    'ia.explorador_nombre': 'मॉडल का नाम मान्य नहीं है।',
    'ia.servidor_imagen':
      'स्थानीय छवि सर्वर से कनेक्ट नहीं हो सका। सुनिश्चित करें कि ComfyUI या Stable Diffusion WebUI चल रहा है और फिर से प्रयास करें।',
    'ia.respuesta_grande': 'प्रदाता ने बहुत बड़ी छवि लौटाई। छोटा आकार या कोई दूसरा प्रदाता आज़माएँ।',
    'ia.imagen_no_generada': 'प्रदाता ने कोई छवि नहीं लौटाई।',
    'ia.sin_modelo_imagen':
      'इस प्रदाता के पास छवियाँ बनाने वाला कोई मॉडल नहीं है: दूसरा चुनें या ऐसा मॉडल इंस्टॉल करें जो छवियों का समर्थन करता हो।',
    'ia.lmstudio_servidor_fallo': 'LM Studio सर्वर शुरू नहीं हो सका (कोड {codigo})।',
    'ia.lmstudio_sin_app': 'इस कंप्यूटर पर LM Studio नहीं मिला।',
  },
  ui: {
    winget: {
      instalar: 'इंस्टॉल करें',
      actualizar: 'अपडेट करें',
      seEjecutara: 'WolfCore Dev ठीक यही कमांड चलाएगा:',
      confirmar: 'हाँ, इंस्टॉल करें',
      ejecutando: (s: number) =>
        `इंस्टॉल हो रहा है… (${s} से.)। इसमें कुछ मिनट लग सकते हैं: WolfCore Dev बंद न करें।`,
      hecho: 'इंस्टॉलेशन पूरा हुआ।',
      yaEstaba: 'यह पहले से इंस्टॉल और अद्यतन था।',
      fallo: 'इंस्टॉलेशन ठीक से पूरा नहीं हुआ: विवरण वाली सूचना देखें।',
      verSalida: 'इंस्टॉलर का आउटपुट देखें',
      sinWinget: 'इस कंप्यूटर में winget (ऐप इंस्टॉलर) नहीं है: इसे Microsoft Store से इंस्टॉल करें।',
      instalado: 'इंस्टॉल है',
      noInstalado: 'इंस्टॉल नहीं है',
      paginaOficial: 'आधिकारिक पेज',
    },
    progreso: {
      fases: {
        preparando: 'तैयार किया जा रहा है…',
        descargando: 'डाउनलोड हो रहा है…',
        verificando: 'डाउनलोड की जाँच हो रही है…',
        instalando: 'इंस्टॉल हो रहा है…',
      },
      bytes: (hecho: string, total: string) => `${hecho} / ${total}`,
      porcentaje: (n: number) => `${n} %`,
      segundos: (s: number) => `${s} s`,
      etiqueta: 'इंस्टॉलेशन की प्रगति',
      aviso: 'इसमें कुछ मिनट लग सकते हैं: WolfCore Dev को बंद न करें।',
      desinstalar: {
        fases: {
          deteniendo: 'रोका जा रहा है…',
          quitando: 'फ़ाइलें हटाई जा रही हैं…',
          limpiando: 'सफ़ाई हो रही है…',
        },
        etiqueta: 'अनइंस्टॉल की प्रगति',
        aviso: 'इसमें थोड़ा समय लग सकता है: WolfCore Dev बंद न करें।',
      },
    },
    pwsh: {
      titulo: 'PowerShell 7',
      intro:
        'PowerShell का आधुनिक संस्करण। Windows में Windows PowerShell 5.1 आता है; इस पेज के कई हिस्सों (जैसे CompletionPredictor) को PowerShell 7 चाहिए।',
      instalada: (v: string) => `इंस्टॉल है: ${v}`,
      instaladaSinVersion: 'इंस्टॉल है',
      noInstalada: 'इंस्टॉल नहीं है',
      ultima: (v: string) => `नवीनतम रिलीज़: ${v}`,
      sinUltima: 'नवीनतम संस्करण की जाँच नहीं हो सकी (ऑफ़लाइन)।',
      desactualizada: 'नया संस्करण उपलब्ध है',
      alDia: 'अद्यतन',
      instalar: 'PowerShell 7 इंस्टॉल करें',
      actualizar: 'PowerShell 7 अपडेट करें',
      viaWinget:
        'यह winget से, केवल आपके उपयोगकर्ता के लिए और बिना व्यवस्थापक अनुमति के इंस्टॉल होता है। यह कमांड चलेगा:',
      viaMsi: 'इस कंप्यूटर में winget नहीं है: PowerShell का आधिकारिक MSI इंस्टॉलर उपयोग होगा। चरण ये हैं:',
      pasoDescargar: 'github.com/PowerShell/PowerShell की रिलीज़ से आधिकारिक MSI डाउनलोड करना।',
      pasoHuella:
        'उसी रिलीज़ की hashes.sha256 फ़ाइल से उसका SHA-256 जाँचना। फ़िंगरप्रिंट के बिना कुछ इंस्टॉल नहीं होता।',
      pasoMsiexec:
        'व्यवस्थापक अनुमति से msiexec /package <MSI> /quiet /norestart चलाना (Windows एक बार पूछेगा)।',
      hecho: 'हो गया। PowerShell 7 उपयोग करने के लिए नया टर्मिनल खोलें।',
      hechoMsi: (v: string) => `PowerShell ${v} इंस्टॉल हो गया। उपयोग करने के लिए नया टर्मिनल खोलें।`,
    },
    pasos: {
      titulo: 'जो कुछ कम है, सब इंस्टॉल करें',
      ayuda:
        'कमांड देख लें: पुष्टि करने पर WolfCore Dev उन्हें बिना व्यवस्थापक अनुमति के एक-एक करके चलाता है और हर एक की प्रगति दिखाता है।',
      boton: (n: number) => `जो कम है उसे इंस्टॉल करें (${n})`,
      nada: 'यहाँ से इंस्टॉल करने लायक कुछ भी कम नहीं है।',
      confirmar: 'हाँ, कमांड चलाएँ',
      progreso: (i: number, n: number) => `चरण ${i} / ${n}`,
      estado: {
        pendiente: 'बाकी',
        enCurso: 'चल रहा है…',
        ok: 'हो गया',
        fallo: 'विफल',
      },
      terminado: (ok: number, n: number) => `पूरा: ${n} में से ${ok} इंस्टॉल हुए।`,
    },
    filtro: {
      otroSistema: (sistema: string) =>
        `यह कंप्यूटर ${sistema} नहीं है: WolfCore Dev केवल उसी सिस्टम पर इंस्टॉल करता है जहाँ वह खुला है। अपने ${sistema} कंप्यूटर पर ऊपर दी गई गाइड के कमांड उपयोग करें।`,
      linuxSinWsl: 'इस कंप्यूटर से Linux में इंस्टॉल करने के लिए WSL वितरण चाहिए: इसे WSL टूल से बनाएँ।',
    },
    lmStudio: {
      instalarAyuda:
        'LM Studio इंस्टॉल नहीं है। यह winget (ElementLabs.LMStudio) से, केवल आपके उपयोगकर्ता के लिए इंस्टॉल होता है:',
      sinCli:
        'LM Studio इंस्टॉल है, पर उसने अभी अपना lms टूल नहीं बनाया है। इसे यहाँ से खोलें और WolfCore Dev अपने आप जाँच लेगा।',
      iniciar: 'सर्वर शुरू करें',
      iniciarAyuda:
        'LM Studio सर्वर केवल 127.0.0.1:1234 पर शुरू करता है (दूसरे कंप्यूटरों से नहीं दिखता)। यह चलेगा:',
      iniciando: (s: number) => `सर्वर शुरू हो रहा है… (${s} से.)`,
      iniciado: 'LM Studio सर्वर 127.0.0.1:1234 पर शुरू हुआ।',
      abrir: 'LM Studio खोलें',
      abriendo: 'LM Studio खुल रहा है…',
      esperandoCli: (s: number) => `LM Studio के तैयार होने की प्रतीक्षा… (${s} से)`,
      noAparecio: 'LM Studio ने अभी lms टूल नहीं बनाया है। उसे पूरी तरह लोड होने दें और «फिर से जाँचें» दबाएँ।',
      abrirFallo: 'LM Studio नहीं खुल सका।',
      listo: 'हो गया: lms टूल अब उपलब्ध है।',
    },
    agentes: {
      grupoCli: 'कंसोल (CLI)',
      grupoCliAyuda:
        'टर्मिनल से उपयोग होते हैं। npm पैकेज WolfCore Dev के Node से इंस्टॉल होते हैं; Antigravity CLI winget से।',
      grupoGui: 'इंटरफ़ेस वाले (GUI)',
      grupoGuiAyuda:
        'डेस्कटॉप ऐप्स। ये winget से अपने आधिकारिक पैकेज से इंस्टॉल होते हैं, जिसका फ़िंगरप्रिंट जाँचा जाता है।',
      sinHermes:
        'Hermes Agent का winget में कोई डेस्कटॉप ऐप नहीं है और उसका इंस्टॉलर बिना प्रकाशित फ़िंगरप्रिंट वाली स्क्रिप्ट है: WolfCore Dev उसे नहीं चलाता। उसकी आधिकारिक गाइड देखें।',
    },
    locales: {
      puerto: 'पोर्ट',
      guardarPuerto: 'पोर्ट सहेजें',
      puertoGuardado: (p: number) => `पोर्ट ${p} सहेजा गया: अगली बार शुरू होने पर उपयोग होगा।`,
      autoIniciar: 'WolfCore Dev शुरू होने पर चालू करें',
      ayuda: 'हमेशा केवल 127.0.0.1 पर (दूसरे कंप्यूटरों से नहीं दिखता)। पोर्ट 1024 से 65535 तक हो और खाली हो।',
    },
    omni: {
      instalar: 'OmniRoute इंस्टॉल करें',
      instalarAyuda:
        'यह WolfCore Dev के Node से उसके अपने फ़ोल्डर में इंस्टॉल होता है (आपका ग्लोबल npm नहीं बदलता)। फिर अपने आप जाँचा जाता है।',
      instalado: 'जाँचा गया: OmniRoute इंस्टॉल है। अब आप इसे शुरू कर सकते हैं।',
    },
  },
};
