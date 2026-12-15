import type { TextosP11d } from './es';

/** P11 (hi). Misma forma que `es.ts`. */
export const p11dHi: TextosP11d = {
  git: {
    pestana: 'नई गतिविधि',
    boton: (n: number): string => `नई गतिविधि (${n})`,
    botonAyuda: 'रिमोट के नए कमिट और, GitHub जुड़ा होने पर, नए issues, pull requests और टिप्पणियाँ।',
    descripcion:
      'इस प्रोजेक्ट के रिमोट में क्या नया है। जब तक आप «बदलाव लाएँ» नहीं दबाते, आपके फ़ोल्डर में कुछ नहीं बदलता।',
    commitsTitulo: (rama: string): string => `${rama} में नए कमिट`,
    commitsNinguno: 'रिमोट में कोई नया कमिट नहीं है।',
    sinRevisar: 'इस प्रोजेक्ट का रिमोट अभी तक नहीं जाँचा गया। अभी देखने के लिए «रीफ़्रेश» दबाएँ।',
    sinRemoto: 'यह ब्रांच किसी रिमोट ब्रांच को ट्रैक नहीं करती: लाने के लिए कुछ नहीं है।',
    errorRemoto:
      'रिमोट की जाँच नहीं हो सकी। कनेक्शन जाँचें और देखें कि Git की रिपॉज़िटरी तक पहुँच है (टर्मिनल में «git fetch» आज़माएँ), फिर «रीफ़्रेश» दबाएँ।',
    yMas: (n: number): string => `…और ${n} अन्य।`,
    traer: 'बदलाव लाएँ',
    consultado: (fecha: string): string => `जाँचा गया: ${fecha}`,
    actualizar: 'रीफ़्रेश',
    githubTitulo: 'GitHub पर',
    githubNinguna: 'कोई नया issue, pull request या टिप्पणी नहीं है।',
    githubSinSesion:
      'इस रिपॉज़िटरी के नए issues, pull requests और टिप्पणियाँ यहाँ देखने के लिए अपना GitHub खाता जोड़ें।',
    githubError:
      'GitHub की जाँच नहीं हो सकी। कनेक्शन जाँचें और देखें कि आपके खाते की इस रिपॉज़िटरी तक पहुँच है, फिर «रीफ़्रेश» दबाएँ।',
    githubLimite:
      'GitHub ने दोबारा जाँचने से पहले प्रतीक्षा करने को कहा है। आख़िरी बार देखी गई जानकारी दिखाई जा रही है; बाद में फिर कोशिश करें।',
    githubNota: 'केवल पढ़ने के लिए: «पढ़ा हुआ चिह्नित करें» इस कंप्यूटर पर सहेजा जाता है, GitHub पर नहीं।',
    tipoIssue: 'Issue',
    tipoPr: 'Pull request',
    tipoComentario: 'टिप्पणी',
    abrir: 'खोलें',
    marcarLeido: 'पढ़ा हुआ चिह्नित करें',
    marcarTodo: 'सभी को पढ़ा हुआ चिह्नित करें',
    nuevo: 'नया',
    errorAccion: 'कार्रवाई पूरी नहीं हो सकी',
    ajustesIndice: 'इतिहास, Git और ईमेल',
  },
};
