import { afterEach, describe, expect, it } from 'vitest';
import { crearClienteIa, type ConfigProveedorIa } from '../src/ia/proveedores';
import {
  camposRazonar,
  filtroPensamiento,
  olvidarRechazados,
  sinPensamiento,
} from '../src/ia/razonamiento';
import { elegirModeloLocal } from '../src/lobo/asistente';
import { contextoConversacion } from '../src/chat/documentos';

const groq: ConfigProveedorIa = {
  id: 'groq',
  tipo: 'compatible',
  nombre: 'Groq',
  urlBase: 'https://api.groq.com/openai/v1',
  modelo: 'openai/gpt-oss-120b',
};
const ollama: ConfigProveedorIa = {
  id: 'ollama',
  tipo: 'ollama',
  nombre: 'Ollama',
  urlBase: null,
  modelo: null,
};
const sse = (...t: string[]): Response =>
  new Response(
    t.map((x) => `data: ${JSON.stringify({ choices: [{ delta: { content: x } }] })}\n\n`).join('') +
      'data: [DONE]\n\n',
    { headers: { 'content-type': 'text/event-stream' } },
  );
const hola = [{ rol: 'usuario' as const, texto: 'hola' }];
afterEach(olvidarRechazados);

describe('modelos que piensan', () => {
  it('cada familia recibe solo el campo que documenta', () => {
    expect(camposRazonar('ollama', 'qwen3.5:4b', false)).toEqual({ think: false });
    expect(camposRazonar('ollama', 'gpt-oss:20b', false)).toEqual({ think: 'low' });
    expect(camposRazonar('compatible', 'openai/gpt-oss-120b', false)).toEqual({
      reasoning_effort: 'low',
    });
    expect(camposRazonar('compatible', 'gemini-2.5-flash', false)).toEqual({
      reasoning_effort: 'none',
    });
    expect(camposRazonar('gemini', 'gemini-flash-latest', true)).toEqual({
      thinkingConfig: { thinkingLevel: 'high' },
    });
    expect(camposRazonar('compatible', 'mistral-small-latest', false)).toEqual({});
    expect(camposRazonar('ollama', 'qwen3.5:4b', undefined)).toEqual({});
  });

  it('si el proveedor rechaza el campo, repite sin él y lo recuerda', async () => {
    const cuerpos: Record<string, unknown>[] = [];
    const c = crearClienteIa(groq, async (_u, i) => {
      const b = JSON.parse(String(i.body)) as Record<string, unknown>;
      cuerpos.push(b);
      return 'reasoning_effort' in b
        ? new Response('{"error":{"message":"unknown field"}}', { status: 400 })
        : sse('Hola');
    });
    expect((await c.chat('k'.repeat(20), groq.modelo!, hola, { razonar: false })).texto).toBe(
      'Hola',
    );
    await c.chat('k'.repeat(20), groq.modelo!, hola, { razonar: false });
    expect(cuerpos.map((b) => 'reasoning_effort' in b)).toEqual([true, false, false]);
  });

  it('si se corta a mitad de la respuesta no se repite (duplicaría el texto)', async () => {
    const vistos: string[] = [];
    let n = 0;
    const c = crearClienteIa(ollama, async () => {
      n++;
      return new Response('{"message":{"content":"Medio"},"done":false}\n{"error":"se cayó"}\n');
    });
    await expect(
      c.chat(null, 'qwen3.5:4b', hola, { razonar: false, alTexto: (t) => vistos.push(t) }),
    ).rejects.toMatchObject({ codigo: 'ia.respuesta_rara' });
    expect([n, vistos.join('')]).toEqual([1, 'Medio']);
  });

  it('una clave rechazada no se reintenta', async () => {
    let n = 0;
    const c = crearClienteIa(groq, async () => {
      n++;
      return new Response('{"error":{"message":"invalid api key"}}', { status: 401 });
    });
    await expect(
      c.chat('k'.repeat(20), groq.modelo!, hola, { razonar: false }),
    ).rejects.toMatchObject({ codigo: 'ia.clave_invalida' });
    expect(n).toBe(1);
  });

  it('un Ollama recibe think y la temperatura', async () => {
    let cuerpo: Record<string, unknown> = {};
    const c = crearClienteIa(ollama, async (_u, i) => {
      cuerpo = JSON.parse(String(i.body)) as Record<string, unknown>;
      return new Response('{"message":{"content":"ok"},"done":true}\n');
    });
    await c.chat(null, 'qwen3.5:4b', hola, { razonar: false, temperatura: 0.4 });
    expect(cuerpo).toMatchObject({ think: false, options: { temperature: 0.4 } });
  });

  it('lo pensado dentro del texto no se enseña, tampoco partido en trozos', async () => {
    const vistos: string[] = [];
    const c = crearClienteIa(groq, async () =>
      sse('<th', 'ink>a ver', '…</thi', 'nk>\n\nHo', 'la'),
    );
    const r = await c.chat('k'.repeat(20), 'deepseek-r1', hola, { alTexto: (t) => vistos.push(t) });
    expect(r.texto).toBe('Hola');
    expect(vistos.join('')).toBe('Hola');
    expect(sinPensamiento('<b>no es pensar</b>')).toBe('<b>no es pensar</b>');
    const f = filtroPensamiento();
    expect(f.pasar('<')).toBe('');
    expect(f.fin()).toBe('<');
  });
});

describe('modelo y ventana para conversar', () => {
  it('prefiere uno de conversación a uno de programar o a uno que solo piensa', () => {
    expect(elegirModeloLocal(['qwen2.5-coder:latest', 'qwen3-vl:4b', 'qwen3.5:4b'])).toBe(
      'qwen3.5:4b',
    );
    expect(elegirModeloLocal(['deepseek-r1:8b', 'granite4:3b'])).toBe('granite4:3b');
    expect(elegirModeloLocal(['qwen2.5-coder:7b'])).toBe('qwen2.5-coder:7b');
  });
  it('la ventana va en escalones para no recargar el modelo en cada mensaje', () => {
    expect([100, 9000, 20_000, 120_000].map((n) => contextoConversacion(n, 4096))).toEqual([
      8192, 8192, 16_384, 32_768,
    ]);
  });
});
