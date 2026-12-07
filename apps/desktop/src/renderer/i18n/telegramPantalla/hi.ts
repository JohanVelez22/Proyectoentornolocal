import type { TextosTelegramPantalla } from './es';

/** Pantalla Telegram (P9a) en hi. Misma forma que `es.ts`. */
export const telegramPantallaHi: TextosTelegramPantalla = {
  descripcion:
    'आपका Telegram बॉट: कनेक्शन, बातचीत, जवाब देने वाला मॉडल और इवेंट। यह हिस्सा केवल सवालों के जवाब देता है: चैट से कोई कार्रवाई नहीं चलाता।',
  etiquetaPestanas: 'Telegram के अनुभाग',
  pestanas: {
    conexion: 'कनेक्शन',
    conversacion: 'बातचीत',
    modelo: 'मॉडल',
    eventos: 'इवेंट',
  },
  proximamente: 'जल्द आ रहा है',
  proximos: {
    comandos: 'कमांड और अनुमतियाँ',
    comandosAyuda: 'चुनें कि बॉट कौन-से कमांड स्वीकार करे और उन्हें कौन उपयोग कर सकता है।',
    seguridad: 'सुरक्षा (PIN)',
    seguridadAyuda: 'चैट से किसी भी कार्रवाई से पहले PIN माँगें।',
  },
  tarjetaAjustes: {
    texto:
      'Telegram की अपनी स्क्रीन है: कनेक्शन, बातचीत, जवाब देने वाला मॉडल और इवेंट।',
    abrir: 'Telegram खोलें',
  },
  modelo: {
    titulo: 'जवाब देने वाला मॉडल',
    ayuda:
      'चैट के सामान्य टेक्स्ट का जवाब Zen-Pas यहाँ चुने गए मॉडल से देता है: इस कंप्यूटर का कोई मॉडल या AI में सेट किया गया कोई भी प्रदाता।',
    responde: 'जवाब देता है: {modelo}',
    sinModelo:
      'अभी कोई मॉडल उपलब्ध नहीं है: बॉट चैट में बताएगा कि वह जवाब नहीं दे सकता।',
    nube: 'Telegram चैट के संदेश {proveedor} को भेजे जाएँगे।',
    nubeAyuda:
      'पहली बार बॉट चैट में आपको बताएगा और आपके «हाँ» का इंतज़ार करेगा। गोपनीय जानकारी की सुरक्षा चालू रहती है: कुंजियों वाला संदेश नहीं भेजा जाता।',
    ultima: 'आख़िरी जवाब: {modelo}, {segundos} सेकंड।',
    lentaTitulo: 'लोकल मॉडल जवाब देने में धीमा है',
    lenta:
      'आख़िरी जवाब में {segundos} सेकंड लगे। कोई हल्का लोकल मॉडल या क्लाउड मॉडल आज़माएँ (तब चैट का टेक्स्ट आपके कंप्यूटर से बाहर जाएगा)।',
    irIa: 'AI में मॉडल देखें',
    escribiendo: 'मॉडल के सोचते समय चैट में «टाइप कर रहा है…» दिखता है।',
  },
  conversacion: {
    titulo: 'बातचीत',
    ayuda:
      'जुड़ी हुई चैट ने जो पाया और भेजा, टोकन और कुंजियों के बिना। केवल इसी कंप्यूटर पर सहेजा जाता है।',
    verComoChat: 'चैट की तरह देखें',
    mensajeRecibido: '{hora} पर प्राप्त संदेश',
    mensajeEnviado: '{hora} पर भेजा गया संदेश',
    sistema: 'सिस्टम',
  },
  eventos: {
    titulo: 'इवेंट',
    ayuda:
      'बॉट का हर संदेश, कमांड और जवाब, उसके id, चैट, नतीजे और लगे समय के साथ। इसमें टोकन या कुंजियाँ कभी नहीं होतीं।',
    tope: 'आख़िरी {n} इवेंट सहेजे जाते हैं।',
    vacio: 'अभी कोई इवेंट नहीं है।',
    columnas: {
      id: 'Id',
      hora: 'समय',
      chat: 'चैट',
      usuario: 'उपयोगकर्ता',
      tipo: 'प्रकार',
      resumen: 'सारांश',
      resultado: 'नतीजा',
      duracion: 'अवधि',
    },
    tipos: { mensaje: 'संदेश', comando: 'कमांड', respuesta: 'जवाब' },
    resultados: {
      ok: 'सफल',
      error: 'त्रुटि',
      ignorado: 'अनदेखा',
      limitado: 'सीमा',
      pendiente: 'जारी है',
    },
    exportar: 'CSV निर्यात करें',
    exportado: 'CSV सहेजी गई।',
    verEnRegistros: 'लॉग में देखें',
    borrar: 'इवेंट मिटाएँ',
    borrarTitulo: 'Telegram के इवेंट मिटाएँ?',
    borrarTexto: 'इस कंप्यूटर पर इवेंट की सूची मिट जाएगी। Telegram में कुछ नहीं बदलेगा।',
    errorExportar: 'CSV निर्यात नहीं हो सकी',
  },
};

