/**
 * Frase corta para el botón «Escuchar» de la lista de voces (P4a) con las voces de Windows y las de
 * un proveedor: va en el idioma de la VOZ, no en el de la interfaz. Es neutra (no dice que nada
 * salga o no del equipo, porque con un proveedor sí sale). Las voces locales de Kokoro y Piper
 * tienen su propia muestra en `herramientas/vozSherpa.ts`.
 */
export const MUESTRAS_PRUEBA_VOZ: Readonly<Record<string, string>> = {
  es: 'Hola, esta es una prueba de mi voz. Así sonarán las respuestas.',
  en: 'Hello, this is a test of my voice. This is how answers will sound.',
  pt: 'Olá, este é um teste da minha voz. É assim que as respostas vão soar.',
  fr: 'Bonjour, ceci est un test de ma voix. Voici comment sonneront les réponses.',
  de: 'Hallo, dies ist ein Test meiner Stimme. So werden die Antworten klingen.',
  it: 'Ciao, questa è una prova della mia voce. Così suoneranno le risposte.',
  nl: 'Hallo, dit is een test van mijn stem. Zo zullen de antwoorden klinken.',
  pl: 'Cześć, to jest test mojego głosu. Tak będą brzmiały odpowiedzi.',
  ru: 'Здравствуйте, это проверка моего голоса. Так будут звучать ответы.',
  uk: 'Вітаю, це перевірка мого голосу. Так звучатимуть відповіді.',
  tr: 'Merhaba, bu sesimin bir denemesi. Yanıtlar böyle duyulacak.',
  ja: 'こんにちは、これは私の声のテストです。回答はこのように聞こえます。',
  ko: '안녕하세요, 제 목소리 테스트입니다. 답변은 이렇게 들립니다.',
  zh: '您好，这是我的声音测试。回答听起来就是这样。',
  hi: 'नमस्ते, यह मेरी आवाज़ का परीक्षण है। उत्तर इसी तरह सुनाई देंगे।',
  id: 'Halo, ini adalah uji coba suara saya. Seperti inilah jawaban akan terdengar.',
};

/** Código de idioma que se acepta de fuera para pedir una muestra (`es`, `es-CO`, `zh_CN`…). */
export const IDIOMA_MUESTRA_VOZ = /^[A-Za-z]{2,3}(?:[-_][A-Za-z0-9]{2,8}){0,3}$/;

/** La muestra del idioma (por su base: `es-CO` → `es`); en inglés si no hay la de ese idioma. */
export function muestraPruebaVoz(idioma: string): string {
  const base = idioma.toLowerCase().split(/[-_]/)[0] ?? '';
  return MUESTRAS_PRUEBA_VOZ[base] ?? MUESTRAS_PRUEBA_VOZ['en']!;
}
