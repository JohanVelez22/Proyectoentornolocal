// @vitest-environment happy-dom
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import BloqueCodigo from '../src/renderer/componentes/chat/BloqueCodigo.vue';
import MarkdownChat from '../src/renderer/componentes/chat/MarkdownChat';
import MensajeChat from '../src/renderer/componentes/chat/MensajeChat.vue';

const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
});

function api() {
  const sistema = {
    abrirUrl: vi.fn(async () => undefined),
    copiar: vi.fn(async () => undefined),
  };
  (window as unknown as { entorno: unknown }).entorno = { sistema };
  return sistema;
}

async function montar(componente: unknown, props: Record<string, unknown>) {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NMessageProvider, null, () =>
        h(NNotificationProvider, null, () => h(componente as never, props)),
      ),
  });
  app.mount(el);
  montados.push({ app, el });
  await nextTick();
  return el;
}

const PELIGROS =
  'script, iframe, object, embed, style, link, form, input, svg, math, img, video, audio';

describe('Markdown del Chat dibujado con nodos de Vue (G3c)', () => {
  it('el HTML del modelo se queda como texto: ni etiquetas ni manejadores en el DOM', async () => {
    api();
    const el = await montar(MarkdownChat, {
      texto: [
        '<script>window.hackeado = true</script>',
        '',
        '<img src=x onerror="window.hackeado = true">',
        '',
        '<iframe src="https://malo.test"></iframe>',
        '',
        '<div onclick="window.hackeado = true">clic</div>',
        '',
        '<a href="javascript:window.hackeado = true">trampa</a>',
        '',
        '<svg onload="window.hackeado = true"></svg>',
      ].join('\n'),
    });
    expect(el.querySelector(PELIGROS)).toBeNull();
    expect(el.querySelector('[onerror], [onclick], [onload]')).toBeNull();
    expect(el.textContent).toContain('<script>window.hackeado = true</script>');
    expect(el.textContent).toContain('<img src=x onerror=');
    expect((window as unknown as { hackeado?: boolean }).hackeado).toBeUndefined();
  });

  it('los enlaces http(s) abren fuera, con rel seguro y sin navegar la ventana', async () => {
    const sistema = api();
    const el = await montar(MarkdownChat, {
      texto: 'Mire [la guía](https://ejemplo.com/guia) y http://ejemplo.org/x.',
    });
    const enlaces = [...el.querySelectorAll('a')];
    expect(enlaces).toHaveLength(2);
    for (const a of enlaces) {
      expect(a.getAttribute('rel')).toBe('noopener noreferrer nofollow');
      expect(a.hasAttribute('target')).toBe(false);
      expect(a.getAttribute('title')).toBe(a.getAttribute('href'));
    }
    expect(enlaces[0]!.getAttribute('href')).toBe('https://ejemplo.com/guia');
    const clic = new MouseEvent('click', { bubbles: true, cancelable: true });
    enlaces[0]!.dispatchEvent(clic);
    expect(clic.defaultPrevented).toBe(true);
    expect(sistema.abrirUrl).toHaveBeenCalledWith('https://ejemplo.com/guia');
  });

  it('un enlace con otro esquema no es un enlace, solo su texto', async () => {
    const sistema = api();
    const el = await montar(MarkdownChat, {
      texto: [
        '[a](javascript:alert(1))',
        '[b](data:text/html,<script>1</script>)',
        '[c](file:///C:/Windows/win.ini)',
        '[d](mailto:alguien@ejemplo.com)',
        '[e](ftp://ejemplo.com/x)',
        '[f](https://usuario:clave@ejemplo.com)',
      ].join('\n\n'),
    });
    expect(el.querySelector('a')).toBeNull();
    for (const t of ['a', 'b', 'c', 'd', 'e', 'f']) expect(el.textContent).toContain(t);
    expect(sistema.abrirUrl).not.toHaveBeenCalled();
  });

  it('una imagen remota nunca se carga: sale como enlace al archivo', async () => {
    const el = await montar(MarkdownChat, {
      texto: '![pixel de rastreo](https://rastreo.test/p.png?id=123)',
    });
    expect(el.querySelector('img')).toBeNull();
    const a = el.querySelector('a')!;
    expect(a.getAttribute('href')).toBe('https://rastreo.test/p.png?id=123');
    expect(a.textContent).toBe('pixel de rastreo');
  });

  it('encabezados, listas, citas, tablas y código en línea se dibujan', async () => {
    const el = await montar(MarkdownChat, {
      texto: [
        '## Título',
        '',
        '1. uno',
        '2. dos',
        '',
        '- a',
        '- b',
        '',
        '> cita',
        '',
        '| x | y |',
        '|---|---|',
        '| 1 | 2 |',
        '',
        'con `código` y **negrita**',
      ].join('\n'),
    });
    expect(el.querySelector('h2')?.textContent).toBe('Título');
    expect(el.querySelectorAll('ol li')).toHaveLength(2);
    expect(el.querySelectorAll('ul li')).toHaveLength(2);
    expect(el.querySelector('blockquote')?.textContent).toContain('cita');
    expect(el.querySelectorAll('table th')).toHaveLength(2);
    expect(el.querySelector('code.md-codigo')?.textContent).toBe('código');
    expect(el.querySelector('strong')?.textContent).toBe('negrita');
  });

  it('un bloque de código lleva su lenguaje y un botón que copia el código exacto', async () => {
    const sistema = api();
    const codigo = 'const a = "<b>no soy HTML</b>";\nconsole.log(a);';
    const el = await montar(MarkdownChat, { texto: `\`\`\`js\n${codigo}\n\`\`\`` });
    const bloque = el.querySelector('[data-testid="bloque-codigo"]')!;
    expect(bloque.querySelector('.codigo-lenguaje')?.textContent).toBe('js');
    expect(bloque.querySelector('pre code')?.textContent).toBe(codigo);
    expect(bloque.querySelector('b')).toBeNull();
    const boton = bloque.querySelector<HTMLButtonElement>('[data-testid="bloque-codigo-copiar"]')!;
    boton.click();
    expect(sistema.copiar).toHaveBeenCalledWith(codigo);
    await vi.waitFor(() => expect(boton.textContent).toContain('Copiado'));
  });

  it('BloqueCodigo sin lenguaje muestra «código» y copia sin la etiqueta', async () => {
    const sistema = api();
    const el = await montar(BloqueCodigo, { codigo: 'ls -la', lenguaje: '' });
    expect(el.querySelector('.codigo-lenguaje')?.textContent).toBe('código');
    el.querySelector<HTMLButtonElement>('button')!.click();
    await nextTick();
    expect(sistema.copiar).toHaveBeenCalledWith('ls -la');
  });

  it('un texto a mitad de un flujo (bloque sin cerrar) se dibuja sin romperse', async () => {
    api();
    const el = await montar(MarkdownChat, { texto: 'Hola **negri' });
    expect(el.textContent).toContain('Hola');
    const el2 = await montar(MarkdownChat, { texto: '```python\nprint(1' });
    expect(el2.querySelector('pre code')?.textContent).toBe('print(1');
  });

  it('ningún componente del Chat usa v-html ni innerHTML', () => {
    const base = path.join(__dirname, '..', 'src', 'renderer');
    const archivos = [
      ...readdirSync(path.join(base, 'componentes', 'chat')).map((f) =>
        path.join(base, 'componentes', 'chat', f),
      ),
      path.join(base, 'componentes', 'PestanaChat.vue'),
      path.join(base, 'stores', 'chat.ts'),
      path.join(base, 'utilidades', 'chatMarkdown.ts'),
    ];
    for (const f of archivos) {
      // Sin los comentarios (que explican justo esto): solo el código.
      const t = readFileSync(f, 'utf8')
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/^\s*\/\/.*$/gm, '')
        .replace(/<!--[\s\S]*?-->/g, '');
      expect(t, f).not.toMatch(/v-html|innerHTML|outerHTML|insertAdjacentHTML|document\.write/);
    }
  });
});

describe('MensajeChat', () => {
  it('lo que escribe la persona es texto literal, no Markdown ni HTML', async () => {
    api();
    const el = await montar(MensajeChat, {
      rol: 'usuario',
      texto: '**no** <b>negrita</b>\nlínea 2',
    });
    expect(el.querySelector('.texto-usuario strong, .texto-usuario b')).toBeNull();
    expect(el.textContent).toContain('**no** <b>negrita</b>');
  });

  it('la respuesta del modelo se dibuja como Markdown y dice qué modelo respondió', async () => {
    api();
    const el = await montar(MensajeChat, {
      rol: 'asistente',
      texto: 'Hola **mundo**',
      modelo: 'llama3.2',
      proveedor: 'Ollama',
    });
    expect(el.querySelector('.md strong')?.textContent).toBe('mundo');
    expect(el.querySelector('[data-testid="mensaje-quien"]')?.textContent?.trim()).toBe(
      'llama3.2 · Ollama',
    );
  });

  it('el razonamiento entre <think> va plegado y no se copia con la respuesta', async () => {
    const sistema = api();
    const el = await montar(MensajeChat, {
      rol: 'asistente',
      texto: '<think>pienso mucho</think>\n\nLa respuesta final',
    });
    const det = el.querySelector<HTMLDetailsElement>('[data-testid="razonamiento"]')!;
    expect(det.open).toBe(false);
    expect(det.textContent).toContain('pienso mucho');
    expect(el.querySelector('.md')?.textContent).toContain('La respuesta final');
    el.querySelector<HTMLButtonElement>('[data-testid="mensaje-copiar"]')!.click();
    await nextTick();
    expect(sistema.copiar).toHaveBeenCalledWith('La respuesta final');
  });

  it('Reintentar solo sale en la última respuesta y avisa; copiar copia el texto', async () => {
    const sistema = api();
    const reintentar = vi.fn();
    const el = await montar(MensajeChat, {
      rol: 'asistente',
      texto: 'Respuesta',
      reintentable: true,
      onReintentar: reintentar,
    });
    el.querySelector<HTMLButtonElement>('[data-testid="mensaje-reintentar"]')!.click();
    expect(reintentar).toHaveBeenCalledTimes(1);
    el.querySelector<HTMLButtonElement>('[data-testid="mensaje-copiar"]')!.click();
    await nextTick();
    expect(sistema.copiar).toHaveBeenCalledWith('Respuesta');
    const otro = await montar(MensajeChat, { rol: 'asistente', texto: 'Antigua' });
    expect(otro.querySelector('[data-testid="mensaje-reintentar"]')).toBeNull();
  });

  it('mientras se escribe no hay acciones y sin texto aún dice «Pensando…»', async () => {
    api();
    const el = await montar(MensajeChat, { rol: 'asistente', texto: '', generando: true });
    expect(el.querySelector('[data-testid="mensaje-copiar"]')).toBeNull();
    expect(el.textContent).toContain('Pensando');
  });

  it('avisa de una respuesta detenida, cortada y de las imágenes que no se guardan', async () => {
    api();
    const el = await montar(MensajeChat, {
      rol: 'asistente',
      texto: 'Parcial',
      incompleta: true,
      cortada: true,
      imagenes: 2,
    });
    expect(el.querySelector('[data-testid="mensaje-incompleta"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="mensaje-cortada"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="mensaje-imagenes"]')?.textContent).toContain('2');
  });
});
