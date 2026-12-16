// @vitest-environment happy-dom
import { runInNewContext } from 'node:vm';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import AnalizadorUrl from '../src/renderer/componentes/herramientas/AnalizadorUrl.vue';
import { EJEMPLOS, EJEMPLOS_JUEGO, esEjemplo } from '../src/renderer/utilidades/ejemplosJuego';

// G2e: el analizador de URL y los ejemplos del área de juego, con una API simulada.
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

async function montarAnalizador() {
  const copiar = vi.fn(async () => undefined);
  (window as unknown as { entorno: unknown }).entorno = { sistema: { copiar } };
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(AnalizadorUrl))),
      ),
  });
  app.mount(el);
  montados.push({ app, el });
  await nextTick();
  return { el, copiar };
}

async function escribir(el: HTMLElement, valor: string): Promise<void> {
  const area = el.querySelector('textarea')!;
  area.value = valor;
  area.dispatchEvent(new Event('input', { bubbles: true }));
  await nextTick();
  await nextTick();
}

const porId = (el: HTMLElement, id: string): HTMLElement | null =>
  el.querySelector(`[data-testid="${id}"]`);

describe('Analizador de URL (DOM)', () => {
  it('muestra las partes, enmascara la contraseña y avisa del rastreo; «Quitar rastreo» reconstruye la URL', async () => {
    const { el, copiar } = await montarAnalizador();
    await escribir(
      el,
      'https://ana:claveSecreta@ejemplo.com/ruta/a%20b?id=7&utm_source=x&fbclid=1#sec',
    );
    const partes = porId(el, 'url-partes')!.textContent ?? '';
    expect(partes).toContain('ejemplo.com');
    expect(partes).toContain('a b');
    expect(partes).toContain('sec');
    // La contraseña solo está en el cuadro donde se pegó; en el análisis y en la URL resultante no.
    expect(partes).not.toContain('claveSecreta');
    expect(porId(el, 'url-final')!.textContent).not.toContain('claveSecreta');
    expect(porId(el, 'aviso-credenciales')).not.toBeNull();
    expect(porId(el, 'aviso-tls')).toBeNull();
    expect(porId(el, 'aviso-rastreo')?.textContent).toContain('utm_source');
    expect(porId(el, 'url-final')!.textContent).toContain('utm_source=x');

    (porId(el, 'quitar-rastreo') as HTMLButtonElement).click();
    await nextTick();
    expect(porId(el, 'aviso-rastreo')).toBeNull();
    expect(porId(el, 'url-final')!.textContent).toBe(
      'https://ana:••••••@ejemplo.com/ruta/a%20b?id=7#sec',
    );
    // Copiar entrega la URL completa (es la del propio usuario); en pantalla nunca se ve la contraseña.
    const copiarBtn = porId(el, 'copiar-url') as HTMLButtonElement;
    expect(copiarBtn.textContent).toBe('Copiar (incluye la contraseña)');
    copiarBtn.click();
    await nextTick();
    expect(copiar).toHaveBeenCalledWith('https://ana:claveSecreta@ejemplo.com/ruta/a%20b?id=7#sec');
    // Y hay otro botón que copia lo que se ve, sin la contraseña.
    const sinClave = porId(el, 'copiar-sin-clave') as HTMLButtonElement;
    expect(sinClave.textContent).toBe('Copiar sin contraseña');
    sinClave.click();
    await nextTick();
    expect(copiar).toHaveBeenLastCalledWith('https://ana:••••••@ejemplo.com/ruta/a%20b?id=7#sec');
  });

  it('sin contraseña en la URL solo hay un botón «Copiar»', async () => {
    const { el, copiar } = await montarAnalizador();
    await escribir(el, 'https://ejemplo.com/ruta?x=1');
    expect(porId(el, 'copiar-sin-clave')).toBeNull();
    const btn = porId(el, 'copiar-url') as HTMLButtonElement;
    expect(btn.textContent).toBe('Copiar');
    btn.click();
    await nextTick();
    expect(copiar).toHaveBeenCalledWith('https://ejemplo.com/ruta?x=1');
  });

  it('avisa de http sin TLS y de un posible homógrafo, y dice si no es una URL', async () => {
    const { el } = await montarAnalizador();
    await escribir(el, 'http://pаypal.com/');
    expect(porId(el, 'aviso-tls')).not.toBeNull();
    expect(porId(el, 'aviso-homografo')).not.toBeNull();
    expect(porId(el, 'url-partes')!.textContent).toContain('xn--');
    await escribir(el, 'http://');
    expect(porId(el, 'url-partes')).toBeNull();
    expect(el.querySelector('[role="alert"]')).not.toBeNull();
  });

  it('F16: una frase no es una URL (se dice, sin inventar un host)', async () => {
    const { el } = await montarAnalizador();
    await escribir(el, 'esto no es una url');
    expect(porId(el, 'url-partes')).toBeNull();
    expect(el.querySelector('[role="alert"]')?.textContent).toContain('no parece una URL');
  });

  it('F40: un dominio cirílico que imita a «apple» avisa aunque llegue en punycode', async () => {
    const { el } = await montarAnalizador();
    await escribir(el, 'http://xn--80ak6aa92e.com/');
    expect(porId(el, 'aviso-homografo')?.textContent).toContain('аррӏе');
  });

  it('QA 0.2.2 (H-02): paypa1.com.login-seguro.xyz avisa de imitación con el dominio real', async () => {
    const { el } = await montarAnalizador();
    await escribir(el, 'https://paypa1.com.login-seguro.xyz/acceso?utm_source=x');
    const aviso = porId(el, 'aviso-imitacion')?.textContent ?? '';
    expect(aviso).toContain('login-seguro.xyz');
    expect(aviso).toContain('paypal.com');
    expect(aviso).toContain('cifras en lugar de letras');
    expect(porId(el, 'url-dominio-real')?.textContent).toContain('login-seguro.xyz');
    // Una dirección normal no lleva el aviso.
    await escribir(el, 'https://www.paypal.com/signin');
    expect(porId(el, 'aviso-imitacion')).toBeNull();
    expect(porId(el, 'aviso-tld')).toBeNull();
  });

  it('codifica y decodifica un componente, y no decodifica un % roto', async () => {
    const { el } = await montarAnalizador();
    const area = el.querySelectorAll('textarea')[1]!;
    const botones = (t: string) =>
      [...el.querySelectorAll('button')].find((b) => b.textContent === t)!;
    area.value = 'a b/ñ';
    area.dispatchEvent(new Event('input', { bubbles: true }));
    await nextTick();
    botones('Codificar').click();
    await nextTick();
    expect(porId(el, 'componente-salida')!.textContent).toBe('a%20b%2F%C3%B1');
    area.value = '%E0%A4%A';
    area.dispatchEvent(new Event('input', { bubbles: true }));
    await nextTick();
    botones('Decodificar').click();
    await nextTick();
    expect(porId(el, 'componente-salida')!.classList.contains('mala')).toBe(true);
  });
});

describe('ejemplos del área de juego', () => {
  it('hay hola, bucle y función para PHP, JavaScript y Python, y se reconocen', () => {
    expect(EJEMPLOS).toEqual(['hola', 'bucle', 'funcion']);
    for (const l of ['php', 'javascript', 'python'] as const) {
      for (const id of EJEMPLOS) {
        const c = EJEMPLOS_JUEGO[l][id];
        expect(c.length).toBeGreaterThan(10);
        expect(esEjemplo(c)).toBe(true);
        expect(c.includes('\0')).toBe(false);
      }
    }
    expect(EJEMPLOS_JUEGO.php.hola.startsWith('<?php')).toBe(true);
    expect(esEjemplo('console.log(1)')).toBe(false);
  });

  it('los ejemplos de JavaScript se ejecutan y escriben en la salida', () => {
    for (const id of EJEMPLOS) {
      const lineas: string[] = [];
      const consola = { log: (...a: unknown[]) => lineas.push(a.join(' ')) };
      runInNewContext(EJEMPLOS_JUEGO.javascript[id], { console: consola });
      expect(lineas.length).toBeGreaterThan(0);
    }
  });
});
