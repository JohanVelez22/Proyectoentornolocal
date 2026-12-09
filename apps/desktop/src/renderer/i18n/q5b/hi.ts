import type { TextosQ5b } from './es';

/** Ronda Q5b (hi): Agregar un servicio, phpMyAdmin e IA › Local. Misma forma que `es.ts`. */
export const q5bHi: TextosQ5b = {
  agregar: {
    titulo: 'सेवा जोड़ें',
    descripcion: 'यहाँ वह है जो अभी इंस्टॉल नहीं है। एक संस्करण चुनें और इंस्टॉल दबाएँ।',
    otraVersion: 'कोई और संस्करण या संस्करण बदलना है?',
    irVersiones: 'संस्करण पर जाएँ',
    todoInstalado: 'सभी उपलब्ध सेवाएँ पहले से इंस्टॉल हैं।',
    paraQue: {
      nginx: 'आपकी साइटों को ब्राउज़र में दिखाता है। अनुशंसित वेब सर्वर।',
      php: 'PHP में बने प्रोजेक्ट चलाता है, जैसे Laravel या WordPress।',
      apache: 'एक और वेब सर्वर; उपयोगी जब प्रोजेक्ट .htaccess फ़ाइलें इस्तेमाल करे।',
      mysql: 'आपके प्रोजेक्ट का डेटा रखता है; PHP के साथ सबसे ज़्यादा इस्तेमाल होने वाला डेटाबेस।',
      mariadb: 'MySQL का मुफ़्त विकल्प; लगभग उन्हीं प्रोजेक्ट के लिए काम करता है।',
      postgresql: 'उन्नत डेटाबेस, Laravel, Django और Node के साथ खूब इस्तेमाल होता है।',
      redis: 'कैश, सेशन और कार्य कतारों के लिए तेज़ मेमोरी।',
      mongodb: 'दस्तावेज़ों वाला डेटाबेस, JSON जैसा डेटा रखने वाले प्रोजेक्ट के लिए।',
      mongosh: 'MongoDB को खोजने और संभालने के लिए टर्मिनल।',
      mailpit: 'प्रोजेक्ट के ईमेल असल में भेजे बिना पकड़ता है। अनुशंसित।',
      smtp4dev: 'प्रोजेक्ट के ईमेल के लिए टेस्ट इनबॉक्स, अपनी विंडो के साथ।',
      inbucket: 'प्रोजेक्ट के ईमेल के लिए टेस्ट इनबॉक्स, ब्राउज़र से।',
      papercut: 'प्रोजेक्ट के ईमेल के लिए टेस्ट इनबॉक्स, Windows के लिए।',
      ollama: 'इंटरनेट या खाते के बिना आपके कंप्यूटर पर AI मॉडल चलाता है।',
      meilisearch: 'प्रोजेक्ट के लिए तेज़ खोज (जैसे Laravel Scout के साथ)।',
      cloudflared: 'प्रोजेक्ट को अस्थायी सार्वजनिक पता देता है ताकि दूसरों को दिखाया जा सके।',
      ngrok: 'यही आपके ngrok खाते से: परखने या साझा करने के लिए सार्वजनिक पता।',
    },
  },
  pma: {
    abrir: 'phpMyAdmin खोलें',
    encenderMotor: 'phpMyAdmin खोलने के लिए MySQL या MariaDB चालू करें।',
    sinProyectos: 'अभी कोई प्रोजेक्ट MySQL या MariaDB डेटाबेस इस्तेमाल नहीं करता।',
  },
  iaLocal: {
    cualUso: 'कौन सा इस्तेमाल करूँ?',
    cualUsoOllama: 'Ollama सबसे आसान है: यह बैकग्राउंड में चलता है और शुरुआत के लिए अनुशंसित है।',
    cualUsoLmStudio: 'LM Studio अपनी विंडो वाला ऐप है और Hugging Face के GGUF मॉडल इस्तेमाल करता है।',
    motores: 'स्थानीय AI इंजन',
    estados: { encendido: 'चालू', apagado: 'बंद', noInstalado: 'इंस्टॉल नहीं' },
    irAOllama: 'AI › स्थानीय › Ollama पर जाएँ',
    irALmStudio: 'AI › स्थानीय › LM Studio पर जाएँ',
  },
};
