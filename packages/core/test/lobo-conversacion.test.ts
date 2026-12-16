import { describe, expect, it } from 'vitest';
import { clasificarCharla } from '../src/lobo/conversacion';

describe('charla corta de Lobo (G0)', () => {
  it.each([
    ['hola', 'saludo'],
    ['Hola!', 'saludo'],
    ['¡Hola, Lobo!', 'saludo'],
    ['buenos días', 'saludo'],
    ['Buenas tardes, Lobo', 'saludo'],
    ['¡Hola, Zen-Pas!', 'saludo'],
    ['Gracias, Zen Pas', 'gracias'],
    ['Adiós, zenpas', 'despedida'],
    ['¿Qué puedes hacer, Zen-Pas?', 'ayuda'],
    ['Eres Zen-Pas', 'ayuda'],
    ['hola, ¿qué tal?', 'saludo'],
    ['hello', 'saludo'],
    ['Hi there'.replace(' there', ''), 'saludo'],
    ['olá', 'saludo'],
    ['bonjour', 'saludo'],
    ['Guten Tag', 'saludo'],
    ['ciao', 'saludo'],
    ['привет', 'saludo'],
    ['こんにちは', 'saludo'],
    ['你好', 'saludo'],
    ['안녕하세요', 'saludo'],
    ['नमस्ते', 'saludo'],
    ['merhaba', 'saludo'],
    ['selamat pagi', 'saludo'],
    ['gracias', 'gracias'],
    ['¡Muchas gracias!', 'gracias'],
    ['gracias por la ayuda', 'gracias'],
    ['thank you', 'gracias'],
    ['thanks a lot', 'gracias'],
    ['obrigado', 'gracias'],
    ['merci beaucoup', 'gracias'],
    ['danke', 'gracias'],
    ['ありがとうございます', 'gracias'],
    ['谢谢', 'gracias'],
    ['спасибо', 'gracias'],
    ['adiós', 'despedida'],
    ['hasta luego', 'despedida'],
    ['gracias, adiós', 'despedida'],
    ['bye', 'despedida'],
    ['au revoir', 'despedida'],
    ['再见', 'despedida'],
    ['¿qué puedes hacer?', 'ayuda'],
    ['quién eres', 'ayuda'],
    ['what can you do', 'ayuda'],
    ['ayuda', 'ayuda'],
  ])('«%s» es %s', (texto, esperado) => {
    expect(clasificarCharla(texto)).toBe(esperado);
  });

  it.each([
    'hola, ¿cómo creo una base de datos?',
    'gracias, pero Nginx no arranca',
    '¿cómo creo un proyecto?',
    'el puerto 80 está ocupado',
    'dime la capital de Francia',
    'hello write me a poem',
    '',
    '   ',
    'x'.repeat(120),
  ])('«%s» no es charla', (texto) => {
    expect(clasificarCharla(texto)).toBeNull();
  });
});
