// @vitest-environment happy-dom
import { NMessageProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ResultadoDns } from '../src/shared/api';
import Dns from '../src/renderer/componentes/herramientas/Dns.vue';
import { cambiarIdioma } from '../src/renderer/i18n';

// P8: la pestaña DNS de Mi red con una API simulada: nada pregunta a ningún servidor.
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
  cambiarIdioma('es');
  vi.restoreAllMocks();
});

const RESPUESTA: Extract<ResultadoDns, { ok: true }> = {
  ok: true,
  dominio: 'example.com',
  servidores: ['192.0.2.53', '2001:db8::53'],
  existe: true,
  tipos: [
    { tipo: 'A', estado: 'ok', registros: [{ valor: '192.0.2.1', ttl: 300 }] },
    { tipo: 'AAAA', estado: 'vacio', registros: [] },
    { tipo: 'CNAME', estado: 'vacio', registros: [] },
    { tipo: 'MX', estado: 'ok', registros: [{ valor: 'mx.example.com', prioridad: 10 }] },
    {
      tipo: 'TXT',
      estado: 'ok',
      registros: [{ valor: 'v=spf1 ~all' }, { valor: '<img src=x onerror=alert(1)>' }],
    },
    { tipo: 'NS', estado: 'error', registros: [] },
  ],
  spf: { estado: 'suave', registro: 'v=spf1 ~all' },
  dmarc: { estado: 'falta', registro: null, informes: false },
};

async function montar(dns: (dominio: string) => Promise<ResultadoDns>) {
  const copiar = vi.fn(async () => undefined);
  const consulta = vi.fn(dns);
  (window as unknown as { entorno: unknown }).entorno = {
    sistema: { copiar },
    miRed: { dns: consulta },
  };
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({ render: () => h(NMessageProvider, null, () => h(Dns)) });
  app.mount(el);
  montados.push({ app, el });
  await nextTick();
  return { el, copiar, consulta };
}

const porId = (el: HTMLElement, id: string): HTMLElement | null =>
  el.querySelector(`[data-testid="${id}"]`);
async function asentar(): Promise<void> {
  for (let i = 0; i < 6; i++) await nextTick();
}
async function escribir(el: HTMLElement, valor: string): Promise<void> {
  const entrada = el.querySelector<HTMLInputElement>('#dns-dominio')!;
  entrada.value = valor;
  entrada.dispatchEvent(new Event('input', { bubbles: true }));
  await nextTick();
}
async function consultar(el: HTMLElement): Promise<void> {
  porId(el, 'dns-consultar')!.click();
  await asentar();
}

describe('Mi red · DNS (DOM)', () => {
  it('vacío: campo con etiqueta, ejemplo y aviso de a dónde va la consulta; no pregunta sola', async () => {
    const { el, consulta } = await montar(async () => RESPUESTA);
    expect(el.querySelector('label[for="dns-dominio"]')!.textContent).toBe('Dominio');
    expect(porId(el, 'dns-probar')).not.toBeNull();
    expect(el.textContent).toContain('servidores DNS que ya usa su equipo');
    expect(porId(el, 'dns-resultado')).toBeNull();
    expect(consulta).not.toHaveBeenCalled();
  });

  it('consulta el dominio limpio y pinta registros, servidores y revisiones', async () => {
    const { el, consulta, copiar } = await montar(async () => RESPUESTA);
    await escribir(el, 'https://Example.com/contacto');
    await consultar(el);
    expect(consulta).toHaveBeenCalledWith('example.com');
    expect(porId(el, 'dns-nombre')!.textContent).toBe('example.com');
    expect(porId(el, 'dns-servidores')!.textContent!.trim()).toBe(
      'Se preguntó a: 192.0.2.53, 2001:db8::53',
    );
    const fila = (tipo: string): HTMLElement => el.querySelector(`[data-tipo="${tipo}"]`)!;
    expect(fila('A').textContent).toContain('192.0.2.1');
    expect(fila('A').textContent).toContain('TTL 300 s');
    expect(fila('MX').textContent).toContain('prioridad 10');
    expect(fila('AAAA').textContent).toContain('Sin registros');
    expect(fila('NS').textContent).toContain('El servidor no respondió');
    const spf = el.querySelector('[data-revision="spf"]')!;
    expect(spf.getAttribute('data-nivel')).toBe('bien');
    expect(spf.textContent).toContain('Bien');
    expect(spf.textContent).toContain('«~all»');
    const dmarc = el.querySelector('[data-revision="dmarc"]')!;
    expect(dmarc.getAttribute('data-nivel')).toBe('aviso');
    expect(dmarc.textContent).toContain('Revisar');
    porId(el, 'dns-copiar-todo')!.click();
    await nextTick();
    expect(copiar).toHaveBeenCalledWith(expect.stringContaining('example.com. A 192.0.2.1'));
  });

  it('lo que responde el servidor se pinta como texto, nunca como HTML', async () => {
    const { el } = await montar(async () => RESPUESTA);
    await escribir(el, 'example.com');
    await consultar(el);
    expect(el.querySelector('img')).toBeNull();
    expect(el.querySelector('[data-tipo="TXT"]')!.textContent).toContain('<img src=x');
  });

  it('Intro también consulta, y el ejemplo consulta example.com', async () => {
    const { el, consulta } = await montar(async () => RESPUESTA);
    porId(el, 'dns-probar')!.click();
    await asentar();
    expect(consulta).toHaveBeenCalledWith('example.com');
    await escribir(el, 'example.org');
    el.querySelector<HTMLInputElement>('#dns-dominio')!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    );
    await asentar();
    expect(consulta).toHaveBeenLastCalledWith('example.org');
  });

  it('errores claros: campo vacío, dominio no válido, sin respuesta y fallo del núcleo', async () => {
    const respuestas: (ResultadoDns | Error)[] = [
      { ok: false, motivo: 'dominio' },
      { ok: false, motivo: 'sin_respuesta' },
      Object.assign(new Error('x'), { codigo: 'red.ocupado' }),
    ];
    const { el, consulta } = await montar(async () => {
      const r = respuestas.shift()!;
      if (r instanceof Error) throw r;
      return r;
    });
    await consultar(el);
    expect(consulta).not.toHaveBeenCalled();
    expect(porId(el, 'dns-error')!.textContent).toContain('no es un nombre de dominio');
    expect(porId(el, 'dns-error')!.getAttribute('role')).toBe('alert');
    await escribir(el, 'no vale');
    await consultar(el);
    expect(porId(el, 'dns-error')!.textContent).toContain('no es un nombre de dominio');
    await escribir(el, 'example.com');
    await consultar(el);
    expect(porId(el, 'dns-error')!.textContent).toContain('Ningún servidor DNS respondió');
    await consultar(el);
    expect(porId(el, 'dns-error')!.textContent!.length).toBeGreaterThan(10);
    expect(porId(el, 'dns-resultado')).toBeNull();
  });

  it('un dominio que no existe se dice y no se listan registros', async () => {
    const { el } = await montar(async () => ({ ...RESPUESTA, existe: false }));
    await escribir(el, 'no-existe.example');
    await consultar(el);
    expect(porId(el, 'dns-no-existe')!.textContent).toContain('no existe');
    expect(el.querySelector('[data-tipo="A"]')).toBeNull();
    expect(el.querySelector('[data-revision="spf"]')).toBeNull();
  });

  it('cambia de idioma', async () => {
    cambiarIdioma('en');
    const { el } = await montar(async () => RESPUESTA);
    await escribir(el, 'example.com');
    await consultar(el);
    expect(el.querySelector('label[for="dns-dominio"]')!.textContent).toBe('Domain');
    expect(el.querySelector('[data-revision="spf"]')!.textContent).toContain('Good');
  });
});
