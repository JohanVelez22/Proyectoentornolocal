// @vitest-environment happy-dom
import { NMessageProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  CASOS_TUNEL,
  HERRAMIENTAS_TUNEL,
  carpetaTunel,
  carpetaTunelValida,
  ordenesTunel,
  puertoTunel,
  puertoTunelValido,
  sitioTunel,
  sitioTunelValido,
} from '../src/renderer/utilidades/tunelesOrdenes';
import { diccionarios } from '../src/renderer/i18n';
import { olvidarEstadoGuias } from '../src/renderer/composables/estadoGuias';
import { solicitudes } from '../src/renderer/composables/solicitudes';

const copias = vi.hoisted(() => [] as string[]);
vi.mock('../src/renderer/composables/useHerramienta', () => ({
  useCopiar: () => (t: string) => copias.push(t),
}));
import GuiaTunelesManuales from '../src/renderer/componentes/herramientas/GuiaTunelesManuales.vue';

const DATOS = { puerto: 3000, sitio: 'tienda.test', carpeta: 'C:\\Users\\ana\\fotos' };

describe('Órdenes de túneles (ronda usuario)', () => {
  it('cada herramienta tiene al menos una orden para cada caso', () => {
    for (const hta of HERRAMIENTAS_TUNEL)
      for (const caso of CASOS_TUNEL)
        expect(ordenesTunel(hta, caso, DATOS).length, `${hta}/${caso}`).toBeGreaterThan(0);
  });

  it('cada nota de una orden tiene su texto en los 16 idiomas', () => {
    for (const [id, d] of Object.entries(diccionarios))
      for (const hta of HERRAMIENTAS_TUNEL)
        for (const caso of CASOS_TUNEL) {
          expect(d.guias.tunelesManuales.casos[caso].titulo, id).toBeTruthy();
          for (const o of ordenesTunel(hta, caso, DATOS))
            if (o.nota)
              expect(d.guias.tunelesManuales.notas[o.nota], `${id} ${o.nota}`).toBeTruthy();
        }
  });

  it('no quedan sintaxis antiguas de ngrok 2 ni opciones obsoletas', () => {
    const todo = HERRAMIENTAS_TUNEL.flatMap((hta) =>
      CASOS_TUNEL.flatMap((c) => ordenesTunel(hta, c, DATOS).map((o) => o.texto)),
    ).join('\n');
    expect(todo).not.toMatch(/ -auth| -host-header| -subdomain|--basic-auth|--host-header /);
    expect(todo).toContain('--traffic-policy-file');
    expect(todo).toContain('type: basic-auth');
    expect(todo).toContain('--http-host-header tienda.test');
    expect(todo).toContain('ngrok http "file://C:\\Users\\ana\\fotos"');
    expect(todo).toContain('--basicAuth="usuario:una-clave-larga"');
    expect(todo).toContain('tailscale funnel --set-path=/archivos "C:\\Users\\ana\\fotos"');
    // Los servidores locales escuchan solo en 127.0.0.1.
    for (const l of todo.split('\n').filter((x) => /http-server|http\.server/.test(x)))
      expect(l).toContain('127.0.0.1');
  });

  it('la contraseña de ejemplo de ngrok cumple su mínimo de 8 caracteres', () => {
    const yml = ordenesTunel('ngrok', 'clave', DATOS).find((o) => o.archivo)!.texto;
    const clave = /"usuario:([^"]+)"/.exec(yml)![1]!;
    expect(clave.length).toBeGreaterThanOrEqual(8);
  });

  it('sanea puerto, sitio y carpeta', () => {
    expect(puertoTunel(0)).toBe(8080);
    expect(puertoTunel(70000)).toBe(8080);
    expect(puertoTunel(443)).toBe(443);
    expect(sitioTunel('Mi App.test; rm')).toBe('miapp.test');
    expect(sitioTunel('Tienda.TEST')).toBe('tienda.test');
    expect(sitioTunel('a$(calc).test')).toBe('miapp.test');
    expect(sitioTunelValido('tienda.test')).toBe(true);
    expect(sitioTunelValido('tienda .test')).toBe(false);
    expect(puertoTunelValido(8080.5)).toBe(false);
    expect(carpetaTunel('  ')).toBe('C:\\ruta\\carpeta');
    expect(carpetaTunelValida('  ')).toBe(true);
    // Lo que expandiría PowerShell o cmd, o cortaría la cadena, no se usa: vuelve el ejemplo.
    for (const mala of [
      'C:\\a"b',
      'C:\\a\nb',
      'C:\\$(calc)',
      'C:\\$env:USERPROFILE',
      'C:\\a`b',
      'C:\\%USERPROFILE%',
      'C:\\a!b',
      'C:\\a&calc',
      'C:\\a|b',
      'C:\\a;b',
      'C:\\a<b>',
      'C:\\a^b',
      "C:\\a'b",
      'C:\\a“b”',
      'C:\\a„b',
      'C:\\a‘b’',
      'carpeta\\relativa',
      '\\\\servidor\\recurso',
    ]) {
      expect(carpetaTunelValida(mala), mala).toBe(false);
      expect(carpetaTunel(mala), mala).toBe('C:\\ruta\\carpeta');
    }
    // La barra final se quita siempre («\"» rompería el argumento); la raíz queda «C:\.».
    expect(carpetaTunel('C:\\Users\\ana\\fotos\\')).toBe('C:\\Users\\ana\\fotos');
    expect(carpetaTunel('  D:\\datos\\\\ ')).toBe('D:\\datos');
    expect(carpetaTunel('C:\\')).toBe('C:\\.');
    expect(carpetaTunel('C:\\Mis proyectos\\web (2)')).toBe('C:\\Mis proyectos\\web (2)');
    expect(ordenesTunel('ngrok', 'carpeta', { ...DATOS, carpeta: 'C:\\x\\' })[0]!.texto).toBe(
      'ngrok http "file://C:\\x"',
    );
  });
});

describe('GuiaTunelesManuales en un DOM real', () => {
  let app: App | null = null;
  afterEach(() => {
    app?.unmount();
    app = null;
    document.body.replaceChildren();
    copias.length = 0;
    olvidarEstadoGuias();
    solicitudes.peticionHttp = null;
    solicitudes.herramienta = null;
  });

  async function montar(): Promise<HTMLElement> {
    const el = document.createElement('div');
    document.body.appendChild(el);
    app = createApp({ render: () => h(NMessageProvider, null, () => h(GuiaTunelesManuales)) });
    app.mount(el);
    await nextTick();
    return el;
  }

  it('muestra los 7 casos, copia cada orden y cambia al elegir otra herramienta', async () => {
    const el = await montar();
    expect(el.querySelectorAll('[data-caso]')).toHaveLength(7);
    const primero = el.querySelector<HTMLButtonElement>('[data-caso="puerto"] [data-copiar]')!;
    primero.click();
    expect(copias[0]).toBe('cloudflared tunnel --url http://127.0.0.1:8080');
    (
      [...el.querySelectorAll('[data-testid="tunel-herramienta"] input')].find(
        (i) => (i as HTMLInputElement).value === 'ngrok',
      ) as HTMLInputElement
    ).click();
    await nextTick();
    expect(el.querySelector('[data-caso="carpeta"] code')!.textContent).toContain(
      'ngrok http "file://',
    );
  });

  it('un dato inválido muestra su aviso y las órdenes usan el ejemplo', async () => {
    const el = await montar();
    expect(el.querySelector('[data-testid="tunel-aviso-dato"]')).toBeNull();
    const input = [...el.querySelectorAll<HTMLInputElement>('.dato input')][2]!;
    input.value = 'C:\\$(calc)';
    input.dispatchEvent(new Event('input'));
    await nextTick();
    expect(el.querySelectorAll('[data-testid="tunel-aviso-dato"]')).toHaveLength(1);
    expect(el.querySelector('[data-caso="carpeta"]')!.textContent).toContain('C:\\ruta\\carpeta');
  });

  it('«Probar» abre el cliente HTTP con la dirección local (sin enviarla)', async () => {
    const el = await montar();
    (el.querySelector('[data-testid="tunel-probar"]') as HTMLButtonElement).click();
    expect(solicitudes.herramienta).toBe('clienteHttp');
    expect(solicitudes.peticionHttp).toEqual({ metodo: 'GET', url: 'http://127.0.0.1:8080/' });
  });
});
