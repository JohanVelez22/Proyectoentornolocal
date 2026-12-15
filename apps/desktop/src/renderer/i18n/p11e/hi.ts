/** Textos de la ronda de diseño del 15 dic (hi); la forma de referencia es `p11e/es.ts`. */
import type { p11eEs } from './es';

export const p11eHi: typeof p11eEs = {
  hecho: {
    configurado: 'कॉन्फ़िगर हो गया',
    listo: 'तैयार',
    guardado: 'सहेजा गया',
    conectado: 'कनेक्ट है',
    pendiente: 'बाकी है',
    sinConfigurar: 'कॉन्फ़िगर नहीं',
  },
  ayuda: {
    nota: 'कुछ भी भेजा नहीं जाता: Zen-Pas लिखे हुए सवाल के साथ खुलता है ताकि आप उसे जाँच सकें।',
    ocultado: 'कुंजियाँ और आपका उपयोगकर्ता नाम छिपा दिए गए हैं।',
    queHacer: 'आप क्या कर सकते हैं',
  },
  juego: {
    descripcion:
      'इस कंप्यूटर पर जो इंस्टॉल है उससे PHP, JavaScript, Python, SQL, Go, Java और Bash का अभ्यास और परीक्षण करें।',
  },
  errores: {
    'herramientas.juego_archivo':
      'यह फ़ाइल यहाँ खोली या सहेजी नहीं जा सकती (यह 256 KiB तक की .php, .js, .py, .sql, .go, .java या .sh टेक्स्ट फ़ाइल होनी चाहिए)।',
  },
};
