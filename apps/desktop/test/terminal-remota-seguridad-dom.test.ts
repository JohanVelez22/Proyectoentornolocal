// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { enlaceAbrible, limpiarPegado } from '../src/renderer/utilidades/terminalRemota';

/** La terminal real no hace falta: se comprueba qué pide el formulario al conectar. */
const abrirSesion = vi.fn(async () => ({}));
vi.mock('../src/renderer/componentes/herramientas/terminalRemota/sesiones', () => ({
  abrirSesion: (...a: unknown[]) => abrirSesion(...(a as [])),
}));

import PanelConexion from '../src/renderer/componentes/herramientas/terminalRemota/PanelConexion.vue';

const HOST = {
  id: '0123456789abcdef',
  nombre: 'Producción',
  protocolo: 'ssh',
  host: 'srv.ejemplo.com',
  puerto: 22,
  usuario: 'ana',
  auth: 'contrasena',
  rutaClave: null,
  agente: 'openssh',
  recordarContrasena: true,
  keepalive: true,
};

describe('pegado y enlaces de la terminal', () => {
  it('quita ESC y otros controles (también el cierre del pegado entre corchetes)', () => {
    expect(limpiarPegado('ls -la\n')).toEqual({ texto: 'ls -la\n', quitados: 0 });
    const r = limpiarPegado('echo hola\u001b[201~; rm -rf /\u0007\tfin\r\n\u009b');
    expect(r.texto).toBe('echo hola[201~; rm -rf /\tfin\r\n');
    expect(r.quitados).toBe(3);
    expect(r.texto).not.toContain('\u001b');
  });

  it('solo se abren enlaces http y https sin credenciales', () => {
    expect(enlaceAbrible('https://ejemplo.com/a')).toBe(true);
    expect(enlaceAbrible('http://10.0.0.1:8080')).toBe(true);
    for (const malo of [
      'file:///C:/Windows/System32',
      'javascript:alert(1)',
      'ms-settings:privacy',
      '\\\\servidor\\recurso',
      'https://u:p@ejemplo.com',
      'nada',
    ]) {
      expect(enlaceAbrible(malo), malo).toBe(false);
    }
  });
});

describe('formulario: la contraseña recordada solo vale para su servidor', () => {
  const montados: { app: App; el: HTMLElement }[] = [];
  afterEach(() => {
    for (const { app, el } of montados.splice(0)) {
      app.unmount();
      el.remove();
    }
    document.body.replaceChildren();
    abrirSesion.mockClear();
  });

  const esperar = async (): Promise<void> => {
    for (let i = 0; i < 6; i++) {
      await Promise.resolve();
      await nextTick();
    }
  };

  async function montar() {
    (window as unknown as { entorno: unknown }).entorno = {
      terminalRemota: {
        hosts: vi.fn(async () => [{ ...HOST }]),
        hayContrasena: vi.fn(async () => true),
      },
    };
    const el = document.createElement('div');
    document.body.appendChild(el);
    const app = createApp({
      render: () =>
        h(NNotificationProvider, null, () =>
          h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(PanelConexion))),
        ),
    });
    app.mount(el);
    montados.push({ app, el });
    await esperar();
    return el;
  }

  it('al cambiar el servidor deja de ofrecer la guardada, lo explica y no la pide', async () => {
    const el = await montar();
    (el.querySelector('.lista .fila .datos') as HTMLButtonElement).click();
    await esperar();
    expect(el.textContent).toContain('Hay una contraseña recordada para este servidor.');
    expect(el.querySelector('[data-testid="tr-guardada-no-aplica"]')).toBeNull();

    const host = el.querySelector('[data-testid="tr-host"] input') as HTMLInputElement;
    host.value = 'atacante.ejemplo.com';
    host.dispatchEvent(new Event('input'));
    await esperar();
    const aviso = el.querySelector('[data-testid="tr-guardada-no-aplica"]');
    expect(aviso?.textContent).toContain('ana@srv.ejemplo.com:22');

    (el.querySelector('[data-testid="tr-conectar"]') as HTMLButtonElement).click();
    await esperar();
    expect(abrirSesion).toHaveBeenCalledTimes(1);
    const secretos = (abrirSesion.mock.calls[0] as unknown[])[2] as Record<string, unknown>;
    expect(secretos['usarGuardada']).toBe(false);
    expect(secretos['recordar']).toBe(false);
  });

  it('con el mismo servidor usa la guardada', async () => {
    const el = await montar();
    (el.querySelector('.lista .fila .datos') as HTMLButtonElement).click();
    await esperar();
    (el.querySelector('[data-testid="tr-conectar"]') as HTMLButtonElement).click();
    await esperar();
    const secretos = (abrirSesion.mock.calls[0] as unknown[])[2] as Record<string, unknown>;
    expect(secretos['usarGuardada']).toBe(true);
  });
});
