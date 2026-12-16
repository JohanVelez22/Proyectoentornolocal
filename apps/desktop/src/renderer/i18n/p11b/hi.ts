import type { TextosP11b } from './es';

/** P11b (hi). Misma forma que `es.ts`. */
export const p11bHi: TextosP11b = {
  servicios: {
    titulo: 'सेवाएँ',
    ayuda: 'चलते रहने वाले प्रोग्राम: वेब सर्वर, PHP, डेटाबेस और मेल।',
    enMarcha: (n: number, total: number) => `चालू: ${total} में से ${n}`,
    conError: (n: number) => `समस्या वाली: ${n}`,
    conErrorAyuda:
      'समस्या वाला हर कार्ड बताता है कि क्या हुआ है और उसे ठीक करने या दोबारा कोशिश करने का बटन देता है।',
  },
  lenguajes: {
    titulo: 'भाषाएँ और टूल',
    ayuda:
      'इन्हें चालू या बंद नहीं किया जाता: इंस्टॉल होते ही ये तैयार हैं और आपके प्रोजेक्ट इन्हें अपने आप इस्तेमाल करते हैं।',
    contador: (n: number) => `इंस्टॉल: ${n}`,
    vacioTitulo: 'अभी कोई भाषा इंस्टॉल नहीं है',
    vacioTexto:
      'यदि आपका प्रोजेक्ट Node.js, Python, Go या कोई और भाषा इस्तेमाल करता है, तो उसे «इंस्टॉल नहीं» से इंस्टॉल करें।',
    listo: 'इस्तेमाल के लिए तैयार',
    versionActiva: 'सक्रिय संस्करण',
    versionActivaAyuda: 'नए प्रोजेक्ट यही इस्तेमाल करते हैं।',
    instaladas: (n: number) => `इंस्टॉल संस्करण: ${n}`,
    cambiar: 'संस्करण बदलें',
    errorCarga: 'यह पढ़ा नहीं जा सका कि कौन-सी भाषाएँ और टूल इंस्टॉल हैं।',
    enSistema: 'सिस्टम में इंस्टॉल है',
    versionSistema: 'सिस्टम संस्करण',
    versionDesconocida: 'अज्ञात संस्करण',
    ruta: 'पथ',
    instalarGestionada: 'प्रबंधित संस्करण इंस्टॉल करें',
    notaSistema:
      'WolfCore Dev इसे पहचानता है, पर इसे इंस्टॉल या बदलता नहीं है। प्रबंधित संस्करण सिस्टम वाले के साथ-साथ रहता है।',
  },
  sinInstalar: {
    titulo: 'इंस्टॉल नहीं',
    ayuda: 'जो आप ज़रूरत पड़ने पर जोड़ सकते हैं। «इंस्टॉल करें» आपको संस्करण चुनने पर ले जाता है।',
    contador: (n: number) => `उपलब्ध: ${n}`,
    lenguajes: 'भाषाएँ और टूल',
    instalando: (porcentaje: number) => `इंस्टॉल हो रहा है… ${porcentaje}%`,
    fallo: 'इंस्टॉलेशन पूरा नहीं हुआ।',
    dialogo: (nombre: string) => `${nombre} इंस्टॉल करें`,
    paraQue: {
      node: 'JavaScript प्रोजेक्ट चलाता है: Vite, React, Vue, Next और उनके टूल।',
      python: 'Django, Flask या FastAPI जैसे Python प्रोजेक्ट चलाता है।',
      java: 'Spring Boot जैसे Java प्रोजेक्ट चलाता है। Maven और Gradle को इसकी ज़रूरत होती है।',
      dotnet: 'ASP.NET Core जैसे .NET प्रोजेक्ट चलाता और कंपाइल करता है।',
      go: 'Go में लिखे प्रोजेक्ट कंपाइल करता और चलाता है।',
      rust: 'cargo और rustup से Rust प्रोजेक्ट कंपाइल करता है।',
      bun: 'JavaScript पैकेज चलाने और इंस्टॉल करने के लिए Node.js का तेज़ विकल्प।',
      deno: 'बिना किसी सेटअप के JavaScript और TypeScript चलाता है।',
      zig: 'Zig प्रोजेक्ट कंपाइल करता है; C कंपाइलर के रूप में भी काम करता है।',
      kotlin: 'Kotlin प्रोजेक्ट कंपाइल करता है। Java ज़रूरी है।',
      dart: 'Dart प्रोजेक्ट चलाता और कंपाइल करता है।',
      ruby: 'Rails या Jekyll जैसे Ruby प्रोजेक्ट चलाता है।',
      maven: 'pom.xml फ़ाइल वाले Java प्रोजेक्ट बनाता है।',
      gradle: 'Gradle इस्तेमाल करने वाले Java और Kotlin प्रोजेक्ट बनाता है।',
      composer: 'आपके प्रोजेक्ट के लिए ज़रूरी PHP पैकेज इंस्टॉल करता है (Laravel, Symfony…)। PHP ज़रूरी है।',
    },
  },
};
