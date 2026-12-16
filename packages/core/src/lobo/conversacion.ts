/**
 * Charla corta de Lobo (G0): saludos, agradecimientos, despedidas y «¿qué puedes hacer?» se
 * contestan sin llamar al modelo (no cuestan nada, no salen del equipo y funcionan aunque no haya
 * ningún modelo instalado). El texto de la respuesta lo pone la interfaz en el idioma activo; aquí
 * solo se decide de qué se trata.
 *
 * Solo cuenta lo que es PURA cortesía: si además hay una pregunta («hola, ¿cómo creo una base?»)
 * no es charla y sigue el camino normal (manual + modelo).
 */

export type RespuestaFija = 'saludo' | 'gracias' | 'despedida' | 'ayuda';

/** Sin tildes ni signos, en minúsculas, con espacios simples (las letras no latinas se respetan). */
export function normalizarCharla(t: string): string {
  return t
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^\p{L}\p{N}\p{M}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const SALUDOS = [
  // es
  'hola',
  'holi',
  'holas',
  'buenas',
  'buenos dias',
  'buenas tardes',
  'buenas noches',
  'que tal',
  'como estas',
  'como esta',
  'como andas',
  'que hay',
  // en
  'hello',
  'hi',
  'hey',
  'hiya',
  'howdy',
  'good morning',
  'good afternoon',
  'good evening',
  'how are you',
  'whats up',
  // pt
  'ola',
  'oi',
  'bom dia',
  'boa tarde',
  'boa noite',
  'tudo bem',
  'como vai',
  // fr
  'bonjour',
  'salut',
  'bonsoir',
  'coucou',
  'ca va',
  'comment ca va',
  // de
  'hallo',
  'guten tag',
  'guten morgen',
  'guten abend',
  'servus',
  'moin',
  'wie gehts',
  // it
  'ciao',
  'buongiorno',
  'buonasera',
  'salve',
  'come stai',
  // nl
  'hoi',
  'goedemorgen',
  'goedendag',
  'hoe gaat het',
  // pl
  'czesc',
  'witaj',
  'dzien dobry',
  'siema',
  // ru / uk
  'привет',
  'здравствуйте',
  'здравствуй',
  'добрый день',
  'доброе утро',
  'добрый вечер',
  'привіт',
  'вітаю',
  'добрий день',
  'доброго дня',
  // tr
  'merhaba',
  'selam',
  'gunaydin',
  'iyi gunler',
  'nasilsin',
  // ja / ko / zh
  'こんにちは',
  'こんばんは',
  'おはよう',
  'おはようございます',
  'やあ',
  '안녕',
  '안녕하세요',
  '你好',
  '您好',
  '嗨',
  '哈喽',
  // hi / id
  'नमस्ते',
  'नमस्कार',
  'हैलो',
  'halo',
  'hai',
  'selamat pagi',
  'selamat siang',
  'selamat sore',
  'selamat malam',
  'apa kabar',
];

const GRACIAS = [
  'gracias',
  'mil gracias',
  'thanks',
  'thank you',
  'thx',
  'ty',
  'cheers',
  'obrigado',
  'obrigada',
  'valeu',
  'merci',
  'merci beaucoup',
  'danke',
  'danke schon',
  'vielen dank',
  'grazie',
  'mille grazie',
  'bedankt',
  'dank je',
  'dankjewel',
  'dziekuje',
  'dzieki',
  'спасибо',
  'благодарю',
  'дякую',
  'дякуємо',
  'tesekkurler',
  'tesekkur ederim',
  'sagol',
  'ありがとう',
  'ありがとうございます',
  '감사합니다',
  '고마워요',
  '谢谢',
  '感谢',
  '多谢',
  'धन्यवाद',
  'शुक्रिया',
  'terima kasih',
  'makasih',
];

const DESPEDIDAS = [
  'adios',
  'hasta luego',
  'hasta pronto',
  'hasta manana',
  'chao',
  'chau',
  'nos vemos',
  'bye',
  'bye bye',
  'goodbye',
  'see you',
  'see ya',
  'good night',
  'tchau',
  'ate logo',
  'au revoir',
  'a bientot',
  'tschuss',
  'auf wiedersehen',
  'bis bald',
  'arrivederci',
  'a presto',
  'doei',
  'tot ziens',
  'do widzenia',
  'пока',
  'до свидания',
  'до побачення',
  'hoscakal',
  'gule gule',
  'さようなら',
  'またね',
  '안녕히 가세요',
  '안녕히 계세요',
  '再见',
  'अलविदा',
  'sampai jumpa',
  'dadah',
].map((p) => p);

/** Palabras de relleno que acompañan a la cortesía sin ser una pregunta. */
const RELLENO = [
  'lobo',
  'zen pas',
  'zenpas',
  'wolf',
  'wolfcore',
  'dev',
  'amigo',
  'amiga',
  'equipo',
  'todos',
  'a todos',
  'muy',
  'mucho',
  'muchas',
  'mil',
  'bien',
  'por favor',
  'please',
  'much',
  'very',
  'so',
  'a lot',
  'you',
  'the',
  'my',
  'friend',
  'bro',
  'de',
  'nuevo',
  'otra',
  'vez',
  'again',
  'por',
  'todo',
  'tu',
  'su',
  'la',
  'el',
  'for',
  'your',
  'ayuda',
  'help',
  'y',
  'and',
  'e',
  'et',
  'und',
];

const AYUDAS = [
  'que puedes hacer',
  'que sabes hacer',
  'que haces',
  'quien eres',
  'que eres',
  'eres lobo',
  'eres zen pas',
  'como funcionas',
  'en que me puedes ayudar',
  'en que puedes ayudarme',
  'ayuda',
  'ayudame',
  'help',
  'help me',
  'what can you do',
  'what do you do',
  'who are you',
  'how do you work',
  'o que voce pode fazer',
  'quem e voce',
  'que peux tu faire',
  'qui es tu',
  'que pouvez vous faire',
  'was kannst du',
  'was kannst du tun',
  'wer bist du',
  'cosa sai fare',
  'chi sei',
];

const norm = (l: string[]): string[] =>
  [...new Set(l.map(normalizarCharla))].sort((a, b) => b.length - a.length);
const S = norm(SALUDOS);
const G = norm(GRACIAS);
const D = norm(DESPEDIDAS);
const R = norm(RELLENO);
const A = norm(AYUDAS);

const ESCAPAR = /[.*+?^${}()|[\]\\]/g;
/** Escritura sin espacios entre palabras (CJK): se busca como subcadena. */
const SIN_ESPACIOS = /[぀-ヿ㐀-鿿가-힯]/u;

function contiene(t: string, frase: string): boolean {
  if (SIN_ESPACIOS.test(frase)) return t.includes(frase);
  return new RegExp(`(^| )${frase.replace(ESCAPAR, '\\$&')}( |$)`, 'u').test(t);
}

function quitar(t: string, frases: readonly string[]): string {
  let r = t;
  for (const f of frases) {
    if (SIN_ESPACIOS.test(f)) r = r.split(f).join(' ');
    else {
      const re = new RegExp(`(^| )${f.replace(ESCAPAR, '\\$&')}(?= |$)`, 'gu');
      r = r.replace(re, ' ');
    }
  }
  return r.replace(/\s+/g, ' ').trim();
}

/**
 * ¿Es pura charla? Devuelve de qué tipo (con prioridad despedida > gracias > saludo) o `null` si
 * hay algo más que cortesía —una pregunta, un tema— o el mensaje es largo.
 */
export function clasificarCharla(pregunta: string): RespuestaFija | null {
  const t = normalizarCharla(pregunta);
  if (t === '' || t.length > 80) return null;
  // «¿Qué puedes hacer?»: la frase entera (con un posible «Lobo» delante o detrás).
  const sinLobo = quitar(t, ['lobo', 'zen pas', 'zenpas', 'wolfcore', 'wolf']);
  if (A.includes(t) || A.includes(sinLobo)) return 'ayuda';
  const restante = quitar(t, [...D, ...G, ...S, ...R]);
  if (restante !== '') return null;
  if (D.some((f) => contiene(t, f))) return 'despedida';
  if (G.some((f) => contiene(t, f))) return 'gracias';
  if (S.some((f) => contiene(t, f))) return 'saludo';
  return null;
}
