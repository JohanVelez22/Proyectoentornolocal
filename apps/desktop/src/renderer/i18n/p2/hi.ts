import type { TextosP2 } from './es';

/** Ronda del 11 de diciembre, P2 (hi). Misma forma que `es.ts`. */
export const p2Hi: TextosP2 = {
  motivos: {
    sinCambios: 'सहेजने के लिए कोई बदलाव नहीं है।',
  },
  agentes: {
    quitarRegistro: 'पंजीकरण हटाएँ',
    estados: {
      huerfano:
        'पिछली स्थापना से WolfCore Dev अब भी इसकी सेटिंग में पंजीकृत है। इसे उपयोग करने के लिए स्थापित करें या पंजीकरण हटाएँ।',
      instalable: 'WolfCore Dev के Node के साथ npm से स्थापित होता है।',
      winget: 'Windows के आधिकारिक इंस्टॉलर winget से स्थापित होता है।',
      manual: 'इसे हाथ से स्थापित करना होता है: मार्गदर्शिका तरीका बताती है।',
      sinConectar: 'इसे जोड़ें ताकि यह WolfCore Dev के टूल उपयोग करे।',
      conectado: 'जुड़ा है: यह WolfCore Dev के टूल उपयोग करता है।',
    },
  },
  gestor: {
    compatibles:
      'SQL डेटाबेस Adminer में खुलते हैं (MySQL, MariaDB और PostgreSQL)। सेवाओं में phpMyAdmin केवल MySQL और MariaDB खोलता है।',
    sinGestor:
      'MongoDB वेब प्रबंधक में नहीं खुलता: Adminer और phpMyAdmin केवल SQL डेटाबेस संभालते हैं। mongosh या MongoDB Compass उपयोग करें।',
    instalarAdminer: 'Adminer स्थापित करें',
    instalarPhp: 'PHP स्थापित करें',
    encenderPhp: 'PHP चालू करें',
    encenderMotor: (m: string) => `${m} चालू करें`,
    motivos: {
      faltaPhp: 'Adminer PHP पर चलता है: यहाँ से डेटाबेस खोलने के लिए PHP का कोई संस्करण स्थापित करें।',
      noInstalado:
        'यहाँ से डेटाबेस खोलने के लिए Adminer स्थापित करें: यह एक ही फ़ाइल है और कुछ सेट नहीं करना पड़ता।',
      phpApagado: 'Adminer PHP पर चलता है: डेटाबेस खोलने के लिए इसे चालू करें।',
    },
  },
  ftp: {
    redLocalSi: 'चालू: FTP सर्वर चालू रहने तक आपके नेटवर्क के दूसरे उपकरण जुड़ सकते हैं।',
    redLocalNo: 'बंद: केवल यही कंप्यूटर जुड़ सकता है (127.0.0.1)।',
    porProyecto: 'हर प्रोजेक्ट अपनी पहुँच प्रोजेक्ट में चालू करता है।',
  },
  carga: {
    cargando: 'लोड हो रहा है…',
    tarde: 'इसमें सामान्य से अधिक समय लग रहा है। आप प्रतीक्षा कर सकते हैं या रद्द कर सकते हैं।',
  },
  disco: {
    ocupados: (u: string, p: number) => `${u} उपयोग में (${p}%)`,
  },
};
