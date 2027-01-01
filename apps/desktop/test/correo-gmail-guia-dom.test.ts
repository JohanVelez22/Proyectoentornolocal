// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, ref } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import DialogoProveedorSmtp from '../src/renderer/componentes/DialogoProveedorSmtp.vue';

const presets = [
  {
    id: 'gmail',
    nombre: 'Gmail',
    host: 'smtp.gmail.com',
    puerto: 465,
    seguridad: 'tls' as const,
    fuente: 'https://knowledge.workspace.google.com/x',
  },
];
const esperar = async (): Promise<void> => {
  for (let i = 0; i < 8; i++) {
    await nextTick();
    await new Promise((r) => setTimeout(r, 0));
  }
};
afterEach(() => document.body.replaceChildren());

describe('Correo › Gmail paso a paso (para el código del PIN)', () => {
  it('abre con Gmail elegido, explica la contraseña de aplicación y rellena el remitente', async () => {
    const abrirUrl = vi.fn(async () => undefined);
    (window as unknown as { entorno: unknown }).entorno = {
      sistema: { abrirUrl },
      on: () => () => undefined,
    };
    const mostrar = ref(false);
    const el = document.createElement('div');
    document.body.appendChild(el);
    createApp({
      render: () =>
        h(NNotificationProvider, null, () =>
          h(NMessageProvider, null, () =>
            h(NDialogProvider, null, () =>
              h(DialogoProveedorSmtp, {
                show: mostrar.value,
                'onUpdate:show': (v: boolean) => (mostrar.value = v),
                proveedor: null,
                presets,
                existentes: [],
                presetInicial: 'gmail',
              }),
            ),
          ),
        ),
    }).mount(el);
    mostrar.value = true;
    await esperar();
    const guia = document.querySelector('[data-guia-gmail]');
    expect(guia).not.toBeNull();
    expect(guia!.textContent).toContain('contraseña de aplicación');
    document.querySelector<HTMLButtonElement>('[data-clave-app-google]')!.click();
    await esperar();
    expect(abrirUrl).toHaveBeenCalledWith('https://myaccount.google.com/apppasswords');
    // El host ya viene de la plantilla y el remitente sigue al usuario.
    const entradas = [...document.querySelectorAll<HTMLInputElement>('input')];
    expect(entradas.some((i) => i.value === 'smtp.gmail.com')).toBe(true);
    // Con Gmail, el ejemplo del usuario sugiere una dirección de Gmail, no una API key (16.2): se
    // localiza justo por ese placeholder (el remitente usa otro dominio y es input[type=email]).
    const usuario = entradas.find((i) => i.placeholder.includes('gmail.com'))!;
    expect(usuario.placeholder).toContain('gmail.com');
    usuario.value = 'yo@gmail.com';
    usuario.dispatchEvent(new Event('input'));
    await esperar();
    expect(
      [...document.querySelectorAll<HTMLInputElement>('input[type="email"]')].some(
        (i) => i.value === 'yo@gmail.com',
      ),
    ).toBe(true);
  });
});
