import type { TextosP5 } from './es';

/** P5, perfiles de uso (hi). Misma forma que `es.ts`. */
export const p5Hi: TextosP5 = {
  titulo: 'उपयोग प्रोफ़ाइल',
  descripcion:
    'चुनें कि आप कितना सामने देखना चाहते हैं। प्रोफ़ाइल केवल मेनू के मॉड्यूल और टूल दिखाती या छिपाती है: कुछ भी अनइंस्टॉल नहीं होता और खोज (Ctrl+K) सब कुछ ढूँढ लेती है।',
  pregunta: 'आप कितना सामने देखना चाहते हैं?',
  notaAsistente:
    'आप इसे कभी भी सेटिंग्स › उपयोग प्रोफ़ाइल में बदल सकते हैं। कुछ भी अनइंस्टॉल नहीं होता और Ctrl+K सब कुछ ढूँढ लेता है।',
  perfiles: {
    novato: {
      nombre: 'शुरुआती',
      texto: 'मैं अभी शुरू कर रहा हूँ: केवल वही जो साइटें बनाने और खोलने के लिए ज़रूरी है।',
    },
    intermedio: {
      nombre: 'मध्यम',
      texto: 'मैं पहले से प्रोजेक्ट बनाता हूँ: टनल, डीबगिंग, लॉग और अधिक टूल जुड़ते हैं।',
    },
    experto: {
      nombre: 'विशेषज्ञ',
      texto: 'मुझे सब कुछ चाहिए: सभी मॉड्यूल और सभी टूल।',
    },
    personalizado: {
      nombre: 'कस्टम',
      texto: 'क्या दिखे, यह आप तय करते हैं, एक-एक बॉक्स करके।',
    },
  },
  personalizar: 'चुनें कि क्या दिखे',
  resumen: (modulos: number, herramientas: number) =>
    `${modulos} मॉड्यूल और ${herramientas} टूल दिख रहे हैं`,
  modulos: 'मेनू के मॉड्यूल',
  herramientas: 'टूल',
  siempreVisible: 'हमेशा दिखता है',
  motivoEsencial: 'ऐप के उपयोग के लिए ज़रूरी है: इसे छिपाया नहीं जा सकता।',
  notaPersonalizar: 'किसी बॉक्स को चुनने या हटाने पर आपकी प्रोफ़ाइल कस्टम हो जाती है।',
  restablecer: 'रीसेट करें',
  restablecerAyuda: (perfil: string) => `${perfil} प्रोफ़ाइल पर लौटता है और आपके बदलाव हटा देता है।`,
  mostrarOcultar: 'टूल दिखाएँ या छिपाएँ',
  ocultasEnPerfil: (n: number) =>
    n === 1 ? 'आपकी प्रोफ़ाइल में 1 टूल छिपा है' : `आपकी प्रोफ़ाइल में ${n} टूल छिपे हैं`,
  ocultoEnPerfil: 'आपकी प्रोफ़ाइल में छिपा है',
  mostrarEnMenu: (nombre: string) => `“${nombre}” को मेनू में दिखाएँ`,
  mostrarEnHerramientas: (nombre: string) => `“${nombre}” को टूल में दिखाएँ`,
  mostrar: 'दिखाएँ',
  errorGuardar: 'प्रोफ़ाइल सहेजी नहीं जा सकी',
};
