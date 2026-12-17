import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import {
  MAX_BYTES_IMAGEN,
  MAX_IMAGENES_CHAT,
  MAX_SIMULTANEAS_CHAT,
  MAX_TEXTO_CHAT,
} from '../src/chat/servicio';
import { REGLA_SISTEMA_CHAT } from '../src/chat/reglaChat';
import {
  ANTHROPIC,
  CLAVE_OPENAI,
  combo,
  enc,
  fallo,
  flujo,
  montar,
  OLLAMA_LOCAL,
  ollamaTexto,
  OPENAI,
  OPENROUTER,
  openAiTexto,
  usarCarpetaTemporal,
  type Montaje,
} from './chat-montaje';
import { jpegPrueba, pngPrueba, webpPrueba } from './imagenesPrueba';

usarCarpetaTemporal();

// G4: con medidas en la cabecera (el núcleo las mira antes de aceptar la imagen).
const PNG = pngPrueba();
const JPEG = jpegPrueba();
const WEBP = webpPrueba();
const imagen = (b: Buffer, tipo: 'image/png' | 'image/jpeg' | 'image/webp' = 'image/png') => ({
  tipo,
  base64: b.toString('base64'),
});

const texto = (m: Montaje): string => readFileSync(m.archivo, 'utf8');
const mensajesEnviados = (m: Montaje, i = 0): { role: string; content: unknown }[] =>
  m.vistos[i]!.cuerpo['messages'] as { role: string; content: unknown }[];

describe('Chat: lo que se envía al modelo', () => {
  it('solo lleva la instrucción neutra y lo que la persona escribió: nada del programa, sin herramientas', async () => {
    const m = montar();
    await m.enviar({ texto: '¿Qué es un closure?' });
    const v = m.vistos[0]!;
    const msgs = mensajesEnviados(m);
    expect(msgs).toHaveLength(2);
    expect(msgs[0]!.role).toBe('system');
    expect(msgs[1]).toEqual({ role: 'user', content: '¿Qué es un closure?' });
    const s = String(msgs[0]!.content);
    expect(s.length).toBeLessThan(3000);
    expect(s).toContain('español');
    expect(s).toMatch(/no lees el equipo/i);
    // Q11: del programa solo va la regla del Chat (su nombre, una vez, para negarse a hablar de él).
    expect(s).toContain(REGLA_SISTEMA_CHAT);
    const sinRegla = JSON.stringify(v.cuerpo).replace(
      JSON.stringify(REGLA_SISTEMA_CHAT).slice(1, -1),
      '',
    );
    for (const intruso of ['WolfCore', 'Zen-Pas', 'MANUAL', 'ESTADO', 'PREGUNTA', '<<<']) {
      expect(sinRegla).not.toContain(intruso);
    }
    for (const campo of ['tools', 'functions', 'tool_choice', 'tool_config']) {
      expect(v.cuerpo[campo]).toBeUndefined();
    }
  });

  it('manda la conversación anterior en el orden correcto y junta turnos seguidos del mismo rol', async () => {
    const m = montar();
    const a = await m.enviar({ texto: 'uno' });
    const id = a.conversacion.id;
    // Un fallo deja dos preguntas seguidas sin respuesta en medio.
    m.responder = () => new Response('', { status: 500 });
    await fallo(m.enviar({ conversacionId: id, texto: 'dos' }));
    m.responder = () => ollamaTexto('ok');
    await m.enviar({ conversacionId: id, texto: 'tres' });
    const msgs = mensajesEnviados(m, m.vistos.length - 1).map((x) => [x.role, x.content]);
    expect(msgs).toEqual([
      ['system', expect.any(String)],
      ['user', 'uno'],
      ['assistant', 'Hola desde Ollama'],
      ['user', 'dos\n\ntres'],
    ]);
  });

  it('con una conversación enorme descarta los turnos más viejos pero conserva la última pregunta', async () => {
    const m = montar();
    const grande = 'palabra '.repeat(2_000);
    let id: string | null = null;
    for (let i = 0; i < 12; i++) {
      m.responder = () => ollamaTexto(grande);
      const r = await m.enviar({ conversacionId: id, texto: `${i} ${grande}` });
      id = r.conversacion.id;
    }
    const msgs = mensajesEnviados(m, m.vistos.length - 1);
    const total = msgs.reduce((n, x) => n + String(x.content).length, 0);
    expect(total).toBeLessThan(150_000);
    expect(String(msgs[msgs.length - 1]!.content).startsWith('11 ')).toBe(true);
    expect(msgs[1]!.role).toBe('user');
  });

  it('pide responder en el idioma de la interfaz', async () => {
    const m = montar();
    await m.enviar({ texto: 'hi', idioma: 'de' });
    expect(String(mensajesEnviados(m)[0]!.content)).toContain('Deutsch');
    await m.enviar({ texto: 'hi', idioma: 'zz' });
    expect(String(mensajesEnviados(m, 1)[0]!.content)).toContain('English');
  });

  it('rechaza un mensaje vacío, uno demasiado largo y ids o selecciones raras, sin enviar nada', async () => {
    const m = montar();
    expect((await fallo(m.enviar({ texto: '   ' }))).codigo).toBe('chat.mensaje_vacio');
    expect((await fallo(m.enviar({ texto: 'a'.repeat(MAX_TEXTO_CHAT + 1) }))).codigo).toBe(
      'chat.mensaje_largo',
    );
    expect((await fallo(m.enviar({ texto: 'x', conversacionId: '../../x' }))).codigo).toBe(
      'chat.argumento_invalido',
    );
    expect(
      (
        await fallo(
          m.enviar({
            texto: 'x',
            seleccion: { tipo: 'local', motor: 'ollama', modelo: 'no-esta' },
          }),
        )
      ).codigo,
    ).toBe('ia.modelo_invalido');
    expect(
      (
        await fallo(
          m.enviar({
            texto: 'x',
            seleccion: { tipo: 'local', motor: 'ollama', modelo: 'nomic-embed-text' },
          }),
        )
      ).codigo,
    ).toBe('ia.modelo_invalido');
    expect(
      (await fallo(m.enviar({ texto: 'x', seleccion: { tipo: 'proveedor', id: 'nada' } }))).codigo,
    ).toBe('ia.proveedor_no_existe');
    expect(m.vistos).toHaveLength(0);
  });

  it('«Automático» usa el primer modelo local y sin ninguno dice que falta uno', async () => {
    const m = montar();
    await m.enviar({ texto: 'hola', seleccion: { tipo: 'auto' } });
    expect(m.vistos[0]!.url).toBe('http://127.0.0.1:11434/api/chat');
    expect(m.vistos[0]!.cuerpo['model']).toBe('llama3.2');
    m.locales = { ollama: 'apagado', lmstudio: 'apagado', locales: [] };
    expect((await fallo(m.enviar({ texto: 'hola', seleccion: { tipo: 'auto' } }))).codigo).toBe(
      'chat.sin_modelo',
    );
  });

  it('LM Studio va por su puerto con el formato de OpenAI', async () => {
    const m = montar();
    await m.enviar({
      texto: 'hola',
      seleccion: { tipo: 'local', motor: 'lmstudio', modelo: 'qwen2-vl-7b-instruct' },
    });
    expect(m.vistos[0]!.url).toBe('http://127.0.0.1:1234/v1/chat/completions');
  });
});

describe('Chat: respuesta en flujo y guardado', () => {
  it('emite inicio, el modelo que responde y los trozos, y guarda la conversación', async () => {
    const m = montar();
    const r = await m.enviar({ texto: '¿Cómo funciona Docker?' });
    expect(m.eventos.map((e) => e.tipo)).toEqual(['inicio', 'via', 'trozo', 'trozo']);
    // Cada trozo trae todo lo recibido hasta ese momento (ya sin secretos).
    const trozos = m.eventos.flatMap((e) => (e.tipo === 'trozo' ? [e.texto] : []));
    expect(trozos).toEqual(['Hola', 'Hola desde Ollama']);
    expect(r.cancelada).toBe(false);
    expect(r.conversacion.titulo).toBe('¿Cómo funciona Docker?');
    expect(r.conversacion.mensajes.map((x) => [x.rol, x.texto])).toEqual([
      ['usuario', '¿Cómo funciona Docker?'],
      ['asistente', 'Hola desde Ollama'],
    ]);
    const ultimo = r.conversacion.mensajes[1]!;
    expect(ultimo).toMatchObject({
      modelo: 'llama3.2',
      proveedor: 'Ollama',
      tokens: { entrada: 3, salida: 2 },
    });
    expect(r.proveedor).toEqual({ id: 'ollama-local', nombre: 'Ollama', local: true });
  });

  it('agrupa los trozos cuando se pide un intervalo, sin perder ni repetir texto', async () => {
    const m = montar({ intervaloFlujoMs: 30 });
    m.responder = () => ollamaTexto('a', 'b', 'c', 'd', 'e');
    await m.enviar({ texto: 'x' });
    const t = m.eventos.flatMap((e) => (e.tipo === 'trozo' ? [e.texto] : []));
    expect(t[t.length - 1]).toBe('abcde');
    expect(t.length).toBeLessThan(5);
  });

  it('un secreto partido entre dos trozos nunca llega entero ni en su segunda mitad a la ventana', async () => {
    const m = montar();
    const mitad = Math.floor(CLAVE_OPENAI.length / 2);
    m.responder = () =>
      ollamaTexto(`mi clave es ${CLAVE_OPENAI.slice(0, mitad)}`, CLAVE_OPENAI.slice(mitad));
    await m.enviar({ texto: 'hola' });
    const trozos = m.eventos.flatMap((e) => (e.tipo === 'trozo' ? [e.texto] : []));
    expect(trozos.length).toBeGreaterThan(1);
    expect(JSON.stringify(m.eventos)).not.toContain(CLAVE_OPENAI.slice(mitad));
    expect(trozos[trozos.length - 1]).toBe('mi clave es [secreto quitado]');
  });

  it('cancelar a mitad guarda lo recibido como incompleto y no es un error', async () => {
    const m = montar();
    const ctl = new AbortController();
    m.responder = (v) =>
      new Response(
        new ReadableStream<Uint8Array>({
          start(c) {
            c.enqueue(enc.encode('{"message":{"content":"Empiezo"},"done":false}\n'));
            v.init.signal!.addEventListener('abort', () => c.error(new Error('abortado')));
          },
        }),
      );
    const p = m.enviar({ texto: 'cuéntame' }, { senal: ctl.signal });
    // Se cancela tras recibir de verdad el primer trozo (un plazo fijo fallaba en CI lento).
    await vi.waitFor(() => expect(m.eventos.some((e) => e.tipo === 'trozo')).toBe(true), {
      timeout: 10_000,
    });
    ctl.abort();
    const r = await p;
    expect(r.cancelada).toBe(true);
    expect(r.conversacion.mensajes[1]).toMatchObject({ texto: 'Empiezo', incompleta: true });
  });

  it('cancelar antes de recibir nada guarda solo la pregunta', async () => {
    const m = montar();
    const ctl = new AbortController();
    m.responder = (v) =>
      new Promise((_r, rechazar) => {
        v.init.signal!.addEventListener('abort', () => rechazar(new Error('abortado')));
      });
    const p = m.enviar({ texto: 'hola' }, { senal: ctl.signal });
    await new Promise((r) => setTimeout(r, 30));
    ctl.abort();
    const r = await p;
    expect(r.cancelada).toBe(true);
    expect(r.conversacion.mensajes.map((x) => x.rol)).toEqual(['usuario']);
  });

  it('si el proveedor falla antes del primer trozo, el error sube y la pregunta queda guardada', async () => {
    const m = montar();
    m.responder = () => new Response('{"error":"x"}', { status: 429 });
    const e = await fallo(m.enviar({ texto: 'hola' }));
    expect(e.codigo).toBe('ia.limite');
    const lista = await m.almacen.listar();
    expect(lista).toHaveLength(1);
    expect((await m.almacen.obtener(lista[0]!.id)).mensajes.map((x) => x.rol)).toEqual(['usuario']);
  });

  it('si se corta a mitad, guarda lo recibido como incompleto y sube el error', async () => {
    const m = montar();
    m.responder = () =>
      flujo(['{"message":{"content":"Medio"},"done":false}\n', '{"error":"se cayó"}\n']);
    await fallo(m.enviar({ texto: 'hola' }));
    const c = await m.almacen.obtener((await m.almacen.listar())[0]!.id);
    expect(c.mensajes[1]).toMatchObject({ rol: 'asistente', texto: 'Medio', incompleta: true });
  });

  it('una respuesta vacía no se guarda y es chat.sin_respuesta', async () => {
    const m = montar();
    m.responder = () => ollamaTexto();
    expect((await fallo(m.enviar({ texto: 'hola' }))).codigo).toBe('chat.sin_respuesta');
    const c = await m.almacen.obtener((await m.almacen.listar())[0]!.id);
    expect(c.mensajes.map((x) => x.rol)).toEqual(['usuario']);
  });

  it('reintentar cambia la última respuesta por otra sin repetir la pregunta', async () => {
    const m = montar();
    const a = await m.enviar({ texto: 'cuéntame un chiste' });
    m.responder = () => ollamaTexto('Otro chiste');
    const b = await m.enviar({ conversacionId: a.conversacion.id, texto: '', regenerar: true });
    expect(b.conversacion.mensajes.map((x) => [x.rol, x.texto])).toEqual([
      ['usuario', 'cuéntame un chiste'],
      ['asistente', 'Otro chiste'],
    ]);
    const msgs = mensajesEnviados(m, 1).map((x) => x.role);
    expect(msgs).toEqual(['system', 'user']);
  });

  it('reintentar tras un error (sin respuesta guardada) también funciona', async () => {
    const m = montar();
    m.responder = () => new Response('', { status: 500 });
    await fallo(m.enviar({ texto: 'hola' }));
    const id = (await m.almacen.listar())[0]!.id;
    m.responder = () => ollamaTexto('ya');
    const r = await m.enviar({ conversacionId: id, texto: '', regenerar: true });
    expect(r.conversacion.mensajes.map((x) => x.texto)).toEqual(['hola', 'ya']);
  });

  it('dos envíos a la vez a la misma conversación: el segundo es chat.ocupado aunque el primero aún no haya empezado', async () => {
    const m = montar();
    const a = await m.enviar({ texto: 'hola' });
    const liberar: (() => void)[] = [];
    m.responder = () =>
      new Promise((r) => {
        liberar.push(() => r(ollamaTexto('tarde')));
      });
    // Sin esperar entre uno y otro: la marca ha de ponerse antes de cualquier await.
    const primero = m.enviar({ conversacionId: a.conversacion.id, texto: 'uno' });
    const segundo = fallo(m.enviar({ conversacionId: a.conversacion.id, texto: 'dos' }));
    expect((await segundo).codigo).toBe('chat.ocupado');
    await vi.waitFor(() => expect(liberar.length).toBe(1));
    liberar[0]!();
    await primero;
    m.responder = () => ollamaTexto('ok');
    await m.enviar({ conversacionId: a.conversacion.id, texto: 'tres' });
  });

  it('no pasan más de MAX_SIMULTANEAS_CHAT envíos a la vez aunque lleguen en el mismo instante', async () => {
    const m = montar();
    const liberar: (() => void)[] = [];
    m.responder = () =>
      new Promise((r) => {
        liberar.push(() => r(ollamaTexto('x')));
      });
    const envios = Array.from({ length: MAX_SIMULTANEAS_CHAT + 1 }, (_, i) =>
      m.enviar({ texto: `p${i}` }).then(
        () => 'ok',
        (e: unknown) => (e as { codigo?: string }).codigo ?? 'raro',
      ),
    );
    await vi.waitFor(() => expect(liberar.length).toBe(MAX_SIMULTANEAS_CHAT));
    for (const l of liberar) l();
    expect((await Promise.all(envios)).sort()).toEqual(
      [...Array(MAX_SIMULTANEAS_CHAT).fill('ok'), 'chat.demasiadas'].sort(),
    );
  });

  it('no deja enviar dos veces a la vez en la misma conversación', async () => {
    const m = montar();
    const a = await m.enviar({ texto: 'hola' });
    let liberar: () => void = () => undefined;
    // Se espera a que el primer envío llegue de verdad al modelo (no un plazo fijo: en un equipo
    // lento de CI 20 ms no bastaban, `liberar` seguía vacío y la prueba se colgaba 30 s).
    let llamado: () => void = () => undefined;
    const enElModelo = new Promise<void>((r) => {
      llamado = r;
    });
    m.responder = () =>
      new Promise((r) => {
        liberar = () => r(ollamaTexto('tarde'));
        llamado();
      });
    const primero = m.enviar({ conversacionId: a.conversacion.id, texto: 'uno' });
    await enElModelo;
    expect(
      (await fallo(m.enviar({ conversacionId: a.conversacion.id, texto: 'dos' }))).codigo,
    ).toBe('chat.ocupado');
    liberar();
    await primero;
    // Y al terminar se puede seguir.
    m.responder = () => ollamaTexto('ok');
    await m.enviar({ conversacionId: a.conversacion.id, texto: 'tres' });
  });
});

describe('Chat: guardia de secretos', () => {
  const CLAVE = 'sk-proj-AbCdEfGh1234567890ZyXwVuTs';

  it('con algo que parece una clave no envía ni guarda nada hasta que la persona decide', async () => {
    const m = montar();
    const e = await fallo(m.enviar({ texto: `mi clave es ${CLAVE}, ¿sirve?` }));
    expect(e.codigo).toBe('chat.datos_sensibles');
    expect(e.datos).toMatchObject({ cantidad: 1 });
    expect(m.vistos).toHaveLength(0);
    expect(await m.almacen.listar()).toEqual([]);
    expect(m.eventos).toEqual([]);
  });

  it('«quitar» envía el texto sin el secreto', async () => {
    const m = montar();
    await m.enviar({ texto: `mi clave es ${CLAVE}, ¿sirve?`, secretos: 'quitar' });
    const enviado = JSON.stringify(m.vistos[0]!.cuerpo);
    expect(enviado).not.toContain(CLAVE);
    expect(enviado).toContain('[secreto quitado]');
  });

  it('«enviar» manda el original a sabiendas, pero el historial nunca lo guarda', async () => {
    const m = montar();
    await m.enviar({ texto: `mi clave es ${CLAVE}, ¿sirve?`, secretos: 'enviar' });
    expect(JSON.stringify(m.vistos[0]!.cuerpo)).toContain(CLAVE);
    expect(texto(m)).not.toContain(CLAVE);
    expect(texto(m)).toContain('[secreto quitado]');
  });

  it('reintentar reenvía el texto ya guardado, es decir, sin el secreto', async () => {
    const m = montar();
    const a = await m.enviar({ texto: `clave ${CLAVE}`, secretos: 'enviar' });
    await m.enviar({ conversacionId: a.conversacion.id, texto: '', regenerar: true });
    expect(JSON.stringify(m.vistos[1]!.cuerpo)).not.toContain(CLAVE);
  });

  it('revisar() enumera lo que encuentra sin devolver el secreto entero', () => {
    const m = montar();
    const h = m.svc.revisar(`x ${CLAVE} y`);
    expect(h).toHaveLength(1);
    expect(JSON.stringify(h)).not.toContain(CLAVE);
  });

  it('lo que responde el modelo tampoco llega a disco con forma de clave', async () => {
    const m = montar();
    m.responder = () => ollamaTexto(`Prueba con ${CLAVE} en tu .env`);
    await m.enviar({ texto: 'dame un ejemplo' });
    expect(texto(m)).not.toContain(CLAVE);
  });
});

describe('Chat: aviso de la nube', () => {
  it('un proveedor en la nube no recibe nada hasta aceptar el aviso, y local no lo necesita', async () => {
    const m = montar();
    const e = await fallo(
      m.enviar({ texto: 'hola', seleccion: { tipo: 'proveedor', id: 'openai' } }),
    );
    expect(e.codigo).toBe('chat.nube_sin_aceptar');
    expect(e.datos).toMatchObject({ proveedores: 'OpenAI' });
    expect(m.vistos).toHaveLength(0);
    expect(await m.almacen.listar()).toEqual([]);
    await m.enviar({ texto: 'hola', seleccion: { tipo: 'proveedor', id: 'ollama-casa' } });
    expect(m.vistos).toHaveLength(1);
  });

  it('aceptar exige la confirmación y se recuerda por proveedor', async () => {
    const m = montar();
    expect((await fallo(m.svc.aceptarNube(['openai'], false))).codigo).toBe('chat.sin_confirmar');
    await m.svc.aceptarNube(['openai'], true);
    const r = await m.enviar({ texto: 'hola', seleccion: { tipo: 'proveedor', id: 'openai' } });
    expect(r.proveedor).toEqual({ id: 'openai', nombre: 'OpenAI', local: false });
    expect(m.vistos[0]!.url).toBe('https://api.openai.com/v1/chat/completions');
    // Otro proveedor sigue sin estar aceptado.
    expect(
      (await fallo(m.enviar({ texto: 'hola', seleccion: { tipo: 'proveedor', id: 'openrouter' } })))
        .codigo,
    ).toBe('chat.nube_sin_aceptar');
  });

  it('revocar vuelve a pedir el aviso', async () => {
    const m = montar();
    await m.svc.aceptarNube(['openai'], true);
    await m.svc.revocarNube('openai');
    expect(
      (await fallo(m.enviar({ texto: 'hola', seleccion: { tipo: 'proveedor', id: 'openai' } })))
        .codigo,
    ).toBe('chat.nube_sin_aceptar');
  });

  it('si el proveedor pasa a apuntar a otra dirección, hay que aceptar de nuevo', async () => {
    const m = montar();
    await m.svc.aceptarNube(['openrouter'], true);
    m.proveedores = m.proveedores.map((p) =>
      p.id === 'openrouter' ? { ...p, urlBase: 'https://otro-sitio.example/v1' } : p,
    );
    expect(
      (await fallo(m.enviar({ texto: 'hola', seleccion: { tipo: 'proveedor', id: 'openrouter' } })))
        .codigo,
    ).toBe('chat.nube_sin_aceptar');
  });

  it('un Ollama que no es 127.0.0.1 (ni localhost) cuenta como nube', async () => {
    const remoto = {
      ...OLLAMA_LOCAL,
      id: 'ollama-remoto',
      nombre: 'Ollama remoto',
      urlBase: 'https://ollama.ejemplo.test',
    };
    const lh = {
      ...OLLAMA_LOCAL,
      id: 'ollama-lh',
      nombre: 'Ollama lh',
      urlBase: 'http://localhost:11434',
    };
    const m = montar({ proveedores: [OLLAMA_LOCAL, remoto, lh] });
    for (const id of ['ollama-remoto', 'ollama-lh']) {
      expect(
        (await fallo(m.enviar({ texto: 'hola', seleccion: { tipo: 'proveedor', id } }))).codigo,
      ).toBe('chat.nube_sin_aceptar');
    }
    expect(m.vistos).toHaveLength(0);
  });

  it('aceptar un proveedor local o inexistente es un argumento inválido', async () => {
    const m = montar();
    expect((await fallo(m.svc.aceptarNube(['ollama-casa'], true))).codigo).toBe(
      'chat.argumento_invalido',
    );
    expect((await fallo(m.svc.aceptarNube(['nada'], true))).codigo).toBe('ia.proveedor_no_existe');
  });

  it('la clave del proveedor viaja solo en la cabecera y nunca llega a disco ni a un evento', async () => {
    const m = montar();
    await m.svc.aceptarNube(['openai'], true);
    m.responder = () => openAiTexto(`Tu clave es ${CLAVE_OPENAI}`);
    const r = await m.enviar({ texto: 'hola', seleccion: { tipo: 'proveedor', id: 'openai' } });
    expect(m.vistos[0]!.cabeceras['authorization']).toBe(`Bearer ${CLAVE_OPENAI}`);
    expect(JSON.stringify(m.vistos[0]!.cuerpo)).not.toContain(CLAVE_OPENAI);
    expect(texto(m)).not.toContain(CLAVE_OPENAI);
    expect(JSON.stringify(r)).not.toContain(CLAVE_OPENAI);
  });
});

describe('Chat: respaldo del equipo cuando el proveedor no puede', () => {
  const pedir = { texto: 'hola', seleccion: { tipo: 'proveedor' as const, id: 'openai' } };
  it('sin cuota, contesta el modelo local y lo avisa', async () => {
    const m = montar();
    await m.svc.aceptarNube(['openai'], true);
    m.responder = (v) =>
      v.url.includes('api.openai.com')
        ? new Response('{}', { status: 429 })
        : ollamaTexto('Desde su equipo');
    const r = await m.enviar(pedir);
    expect(r.huboRespaldo).toBe(true);
    expect(r.proveedor?.local).toBe(true);
    expect(r.conversacion.mensajes[1]).toMatchObject({ texto: 'Desde su equipo' });
    // Lo que va al modelo local no lleva la clave del proveedor.
    expect(JSON.stringify(m.vistos[1])).not.toContain(CLAVE_OPENAI);
  });
  it('una clave mala no se tapa con el respaldo: la persona tiene que arreglarla', async () => {
    const m = montar();
    await m.svc.aceptarNube(['openai'], true);
    m.responder = () => new Response('{}', { status: 401 });
    expect((await fallo(m.enviar(pedir))).codigo).toBe('ia.clave_invalida');
    expect(m.vistos).toHaveLength(1);
  });
  it('si el local también falla, cuenta el fallo del proveedor elegido', async () => {
    const m = montar();
    await m.svc.aceptarNube(['openai'], true);
    m.responder = (v) => new Response('{}', { status: v.url.includes('openai') ? 429 : 500 });
    expect((await fallo(m.enviar(pedir))).codigo).toBe('ia.limite');
  });
  it('un fallo del modelo local nunca sale a la nube', async () => {
    const m = montar();
    await m.svc.aceptarNube(['openai'], true);
    m.responder = () => new Response('{}', { status: 429 });
    await fallo(m.enviar({ texto: 'hola' }));
    expect(m.vistos).toHaveLength(1);
  });
  it('«Pensar más» llega al modelo y sin él se contesta directo', async () => {
    const m = montar();
    await m.enviar({ texto: 'hola' });
    await m.enviar({ texto: 'hola', pensar: true });
    expect(m.vistos.map((v) => v.cuerpo['think'])).toEqual([false, true]);
  });
});

describe('Chat: combos', () => {
  const dos = (): Montaje =>
    montar({
      combos: [combo({ id: 'mi-combo', proveedorId: 'openai', respaldos: ['openrouter'] })],
    });

  it('pide aceptar el aviso de cada proveedor de la cadena antes de enviar', async () => {
    const m = dos();
    await m.svc.aceptarNube(['openai'], true);
    const e = await fallo(
      m.enviar({ texto: 'hola', seleccion: { tipo: 'combo', id: 'mi-combo' } }),
    );
    expect(e.codigo).toBe('chat.nube_sin_aceptar');
    expect(e.datos).toMatchObject({ proveedores: 'OpenRouter' });
    expect(m.vistos).toHaveLength(0);
  });

  it('usa el principal y, si falla antes de responder, pasa al respaldo y lo avisa', async () => {
    const m = dos();
    await m.svc.aceptarNube(['openai', 'openrouter'], true);
    m.responder = (v) =>
      v.url.includes('api.openai.com')
        ? new Response('{}', { status: 429 })
        : openAiTexto('Soy el respaldo');
    const r = await m.enviar({ texto: 'hola', seleccion: { tipo: 'combo', id: 'mi-combo' } });
    expect(m.vistos.map((v) => v.url)).toEqual([
      'https://api.openai.com/v1/chat/completions',
      'https://openrouter.ai/api/v1/chat/completions',
    ]);
    expect(r.huboRespaldo).toBe(true);
    expect(r.proveedor).toEqual({ id: 'openrouter', nombre: 'OpenRouter', local: false });
    expect(m.eventos.filter((e) => e.tipo === 'via')).toHaveLength(2);
    expect(r.conversacion.mensajes[1]).toMatchObject({
      texto: 'Soy el respaldo',
      proveedor: 'OpenRouter',
    });
    expect(m.muestras).toEqual([
      { id: 'openai', ok: false },
      { id: 'openrouter', ok: true },
    ]);
  });

  it('si todos fallan, devuelve el último error', async () => {
    const m = dos();
    await m.svc.aceptarNube(['openai', 'openrouter'], true);
    m.responder = (v) =>
      v.url.includes('api.openai.com')
        ? new Response('{}', { status: 429 })
        : new Response('{}', { status: 401 });
    const e = await fallo(
      m.enviar({ texto: 'hola', seleccion: { tipo: 'combo', id: 'mi-combo' } }),
    );
    expect(e.codigo).toBe('ia.clave_invalida');
    expect(m.vistos).toHaveLength(2);
  });

  it('una vez que empezó a responder no cambia de proveedor a mitad', async () => {
    const m = dos();
    await m.svc.aceptarNube(['openai', 'openrouter'], true);
    m.responder = (v) =>
      v.url.includes('api.openai.com')
        ? flujo([
            'data: {"choices":[{"delta":{"content":"Medio"}}]}\n\n',
            'data: {"error":{"code":500,"message":"caído"}}\n\n',
          ])
        : openAiTexto('no debería');
    await fallo(m.enviar({ texto: 'hola', seleccion: { tipo: 'combo', id: 'mi-combo' } }));
    expect(m.vistos).toHaveLength(1);
    const c = await m.almacen.obtener((await m.almacen.listar())[0]!.id);
    expect(c.mensajes[1]).toMatchObject({ texto: 'Medio', incompleta: true });
  });

  it('se salta los proveedores sin clave y sin modelo; si no queda ninguno, lo dice', async () => {
    const m = dos();
    await m.svc.aceptarNube(['openai', 'openrouter'], true);
    m.claves['openai'] = null;
    m.responder = () => openAiTexto('desde el respaldo');
    const r = await m.enviar({ texto: 'hola', seleccion: { tipo: 'combo', id: 'mi-combo' } });
    expect(r.proveedor?.id).toBe('openrouter');
    m.proveedores = m.proveedores.map((p) => ({ ...p, modelo: null }));
    expect(
      (await fallo(m.enviar({ texto: 'hola', seleccion: { tipo: 'combo', id: 'mi-combo' } })))
        .codigo,
    ).toBe('chat.combo_sin_opciones');
  });

  it('un combo que ya no existe es un error claro', async () => {
    const m = dos();
    m.combos = [];
    expect(
      (await fallo(m.enviar({ texto: 'hola', seleccion: { tipo: 'combo', id: 'no-existe' } })))
        .codigo,
    ).toBe('ia.combo_no_existe');
  });
});

describe('Chat: imágenes', () => {
  it('un modelo sin visión las rechaza antes de enviar nada', async () => {
    const m = montar();
    const e = await fallo(m.enviar({ texto: 'mira', imagenes: [imagen(PNG)] }));
    expect(e.codigo).toBe('chat.sin_vision');
    expect(m.vistos).toHaveLength(0);
    expect(await m.almacen.listar()).toEqual([]);
  });

  it('con un modelo con visión las manda en base64 en el formato del proveedor', async () => {
    const m = montar();
    await m.enviar({
      texto: 'mira',
      imagenes: [imagen(PNG), imagen(JPEG, 'image/jpeg')],
      seleccion: { tipo: 'local', motor: 'ollama', modelo: 'llava:7b' },
    });
    const u = mensajesEnviados(m)[1] as unknown as { images: string[] };
    expect(u.images).toEqual([PNG.toString('base64'), JPEG.toString('base64')]);
  });

  it('en la nube usa el formato de cada proveedor y exige visión también allí', async () => {
    const m = montar();
    await m.svc.aceptarNube(['anthropic', 'openai'], true);
    await m.enviar({
      texto: 'mira',
      imagenes: [imagen(WEBP, 'image/webp')],
      seleccion: { tipo: 'proveedor', id: 'anthropic' },
    });
    const c = (m.vistos[0]!.cuerpo['messages'] as { content: unknown }[])[0]!.content;
    expect(c).toEqual([
      {
        type: 'image',
        source: { type: 'base64', media_type: 'image/webp', data: WEBP.toString('base64') },
      },
      { type: 'text', text: 'mira' },
    ]);
    m.proveedores = m.proveedores.map((p) =>
      p.id === 'openai' ? { ...p, modelo: 'gpt-3.5-turbo' } : p,
    );
    expect(
      (
        await fallo(
          m.enviar({
            texto: 'mira',
            imagenes: [imagen(PNG)],
            seleccion: { tipo: 'proveedor', id: 'openai' },
          }),
        )
      ).codigo,
    ).toBe('chat.sin_vision');
  });

  it('un combo con imágenes exige visión en todos sus proveedores', async () => {
    const m = montar({
      combos: [combo({ id: 'c', proveedorId: 'openai', respaldos: ['openrouter'] })],
    });
    await m.svc.aceptarNube(['openai', 'openrouter'], true);
    // openrouter con un modelo de texto
    expect(
      (
        await fallo(
          m.enviar({
            texto: 'mira',
            imagenes: [imagen(PNG)],
            seleccion: { tipo: 'combo', id: 'c' },
          }),
        )
      ).codigo,
    ).toBe('chat.sin_vision');
  });

  it('valida tipo, firma de los bytes, tamaño y cantidad', async () => {
    const m = montar();
    const sel = { tipo: 'local', motor: 'ollama', modelo: 'llava:7b' } as const;
    const malas = [
      { tipo: 'image/gif', base64: PNG.toString('base64') },
      { tipo: 'image/png', base64: JPEG.toString('base64') },
      { tipo: 'image/jpeg', base64: PNG.toString('base64') },
      { tipo: 'image/webp', base64: PNG.toString('base64') },
      { tipo: 'image/png', base64: 'esto no es base64!!' },
      { tipo: 'image/png', base64: '' },
      {
        tipo: 'image/png',
        base64: Buffer.concat([PNG, Buffer.alloc(MAX_BYTES_IMAGEN)]).toString('base64'),
      },
    ];
    for (const i of malas) {
      const e = await fallo(m.enviar({ texto: 'x', imagenes: [i as never], seleccion: sel }));
      expect(e.codigo, JSON.stringify(i).slice(0, 40)).toBe('chat.imagen_invalida');
    }
    const muchas = Array.from({ length: MAX_IMAGENES_CHAT + 1 }, () => imagen(PNG));
    expect((await fallo(m.enviar({ texto: 'x', imagenes: muchas, seleccion: sel }))).codigo).toBe(
      'chat.demasiadas_imagenes',
    );
    expect(m.vistos).toHaveLength(0);
  });

  it('una imagen sola, sin texto, se puede enviar; el historial recuerda cuántas pero no los bytes', async () => {
    const m = montar();
    const r = await m.enviar({
      texto: '',
      imagenes: [imagen(PNG)],
      seleccion: { tipo: 'local', motor: 'ollama', modelo: 'llava:7b' },
    });
    expect(r.conversacion.mensajes[0]).toMatchObject({ rol: 'usuario', imagenes: 1 });
    expect(texto(m)).not.toContain(PNG.toString('base64'));
  });

  it('reintentar solo acepta las imágenes que tenía la última pregunta guardada (no las de otra conversación)', async () => {
    const m = montar();
    const vision = { tipo: 'local', motor: 'ollama', modelo: 'llava:7b' } as const;
    const conImagen = await m.enviar({ texto: 'mira', imagenes: [imagen(PNG)], seleccion: vision });
    const sinImagen = await m.enviar({ texto: 'hola', seleccion: vision });
    const n = m.vistos.length;
    // A la conversación sin imágenes no se le cuelan las de otra.
    expect(
      (
        await fallo(
          m.enviar({
            conversacionId: sinImagen.conversacion.id,
            texto: '',
            regenerar: true,
            imagenes: [imagen(PNG)],
            seleccion: vision,
          }),
        )
      ).codigo,
    ).toBe('chat.imagen_invalida');
    // Ni una cantidad distinta de la guardada.
    expect(
      (
        await fallo(
          m.enviar({
            conversacionId: conImagen.conversacion.id,
            texto: '',
            regenerar: true,
            imagenes: [imagen(PNG), imagen(JPEG, 'image/jpeg')],
            seleccion: vision,
          }),
        )
      ).codigo,
    ).toBe('chat.imagen_invalida');
    expect(m.vistos.length).toBe(n);
    // La conversación sigue entera y libre.
    expect((await m.almacen.obtener(sinImagen.conversacion.id)).mensajes).toHaveLength(2);
    // Con la cantidad guardada, sí.
    const r = await m.enviar({
      conversacionId: conImagen.conversacion.id,
      texto: '',
      regenerar: true,
      imagenes: [imagen(PNG)],
      seleccion: vision,
    });
    expect(r.conversacion.mensajes[0]).toMatchObject({ rol: 'usuario', imagenes: 1 });
    expect(m.vistos.length).toBe(n + 1);
  });
});

describe('Chat: estado, exportar y conversaciones', () => {
  it('estado() lista modelos locales (sin embeddings) y proveedores con su visión y su aviso', async () => {
    const m = montar({
      combos: [combo({ id: 'c', proveedorId: 'openai', respaldos: ['anthropic'] })],
    });
    await m.svc.aceptarNube(['openai'], true);
    const e = await m.svc.estado();
    expect(e.locales.map((l) => [l.modelo, l.vision])).toEqual([
      ['llama3.2', false],
      ['llava:7b', true],
      ['qwen2-vl-7b-instruct', true],
    ]);
    expect(e.local).toEqual({ disponible: true, modelo: 'llama3.2' });
    expect(e.proveedores.find((p) => p.id === 'openai')).toMatchObject({
      sale: true,
      vision: true,
      nubeAceptada: true,
    });
    expect(e.proveedores.find((p) => p.id === 'ollama-casa')).toMatchObject({
      sale: false,
      nubeAceptada: false,
    });
    expect(e.combos).toEqual([
      expect.objectContaining({
        id: 'c',
        sale: true,
        vision: true,
        proveedores: ['OpenAI', 'Anthropic'],
        proveedorIds: ['openai', 'anthropic'],
        nubeAceptada: false,
      }),
    ]);
    expect(JSON.stringify(e)).not.toContain(CLAVE_OPENAI);
  });

  it('exporta una conversación a Markdown con título, fecha, modelo y los turnos', async () => {
    const m = montar();
    const r = await m.enviar({ texto: 'Hola **mundo**' });
    const x = await m.svc.exportarMarkdown(r.conversacion.id, {
      usuario: 'Usted',
      asistente: 'Modelo',
      exportadoEl: 'Exportado el',
      con: 'con',
      fecha: '2026-11-30',
    });
    expect(x.nombre).toBe('Hola-mundo-2026-11-30.md');
    expect(x.contenido).toContain('# Hola mundo');
    expect(x.contenido).toContain('## Usted');
    expect(x.contenido).toContain('Hola **mundo**');
    expect(x.contenido).toContain('## Modelo');
    expect(x.contenido).toContain('Hola desde Ollama');
    expect(x.contenido).toContain('llama3.2');
    expect(x.contenido).not.toContain(CLAVE_OPENAI);
  });

  it('el nombre del archivo exportado nunca lleva separadores ni caracteres raros', async () => {
    const m = montar();
    const r = await m.enviar({ texto: 'ok' });
    await m.almacen.renombrar(r.conversacion.id, '../../Windows\\System32:*?"<>|');
    const x = await m.svc.exportarMarkdown(r.conversacion.id, {
      usuario: 'U',
      asistente: 'A',
      exportadoEl: 'E',
      con: 'c',
      fecha: '2026-01-01',
    });
    expect(x.nombre).toMatch(/^[\p{L}\p{N}_-]+(?:-[\p{L}\p{N}_-]+)*\.md$/u);
    expect(x.nombre).not.toMatch(/[\\/:*?"<>|]/);
  });

  it('listar, renombrar, borrar y borrar todo pasan por el núcleo', async () => {
    const m = montar();
    const a = await m.enviar({ texto: 'primera' });
    const b = await m.enviar({ texto: 'segunda' });
    expect((await m.svc.conversaciones()).map((c) => c.titulo)).toEqual(['segunda', 'primera']);
    await m.svc.renombrar(a.conversacion.id, 'Mi tema');
    expect((await m.svc.obtener(a.conversacion.id)).titulo).toBe('Mi tema');
    await m.svc.borrar(b.conversacion.id);
    expect((await m.svc.conversaciones()).map((c) => c.id)).toEqual([a.conversacion.id]);
    await m.svc.borrarTodo();
    expect(await m.svc.conversaciones()).toEqual([]);
  });

  it('la historia de Anthropic y OpenAI usa los clientes de cada familia', async () => {
    const m = montar();
    await m.svc.aceptarNube(['anthropic'], true);
    await m.enviar({ texto: 'hola', seleccion: { tipo: 'proveedor', id: ANTHROPIC.id } });
    expect(m.vistos[0]!.url).toBe('https://api.anthropic.com/v1/messages');
    expect(m.vistos[0]!.cabeceras['x-api-key']).toBe('sk-ant-clave-de-prueba-0123456789');
    expect(OPENROUTER.id).toBe('openrouter');
    expect(OPENAI.id).toBe('openai');
  });
});
