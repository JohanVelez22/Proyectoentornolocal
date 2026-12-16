// @vitest-environment happy-dom
import { NMessageProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ClavePublicaSsh, EstadoClavesSsh, ResultadoCrearClaveSsh } from '../src/shared/api';
import ClavesSsh from '../src/renderer/componentes/herramientas/ClavesSsh.vue';
import { cambiarIdioma } from '../src/renderer/i18n';

// P8: la pantalla de Claves SSH con una API simulada: no se lee ni se escribe ninguna carpeta.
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

/** Datos inventados: una clave pública de ejemplo, que no abre nada. */
const clave = (archivo: string, extra: Partial<ClavePublicaSsh> = {}): ClavePublicaSsh => ({
  archivo,
  tipo: 'ssh-ed25519',
  comentario: 'ana@example.com',
  huella: 'SHA256:AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA',
  publica: `ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIEjemploEjemploEjemploEjemploEjemploEjemplo ${archivo}`,
  tienePrivada: true,
  ...extra,
});
const ESTADO: EstadoClavesSsh = {
  carpeta: 'C:\\Users\\Ana\\.ssh',
  existe: true,
  claves: [clave('id_ed25519.pub'), clave('vieja.pub', { comentario: '', tienePrivada: false })],
  generadorDelSistema: true,
};
/** Frase inventada para la prueba. */
const FRASE = 'frase inventada de prueba';

async function asentar(): Promise<void> {
  for (let i = 0; i < 8; i++) await nextTick();
}

async function montar(
  o: {
    estado?: EstadoClavesSsh | Error;
    crear?: (p: { nombre: string }) => ResultadoCrearClaveSsh;
  } = {},
) {
  const copiar = vi.fn(async () => undefined);
  let actual = o.estado ?? ESTADO;
  const estado = vi.fn(async () => {
    if (actual instanceof Error) throw actual;
    return actual;
  });
  const crear = vi.fn(async (p: { nombre: string; comentario: string; frase: string }) => {
    const r: ResultadoCrearClaveSsh = o.crear?.(p) ?? {
      ok: true,
      clave: clave(`${p.nombre}.pub`),
      metodo: 'interna',
      conFrase: p.frase !== '',
    };
    if (r.ok && !(actual instanceof Error))
      actual = { ...actual, claves: [...actual.claves, r.clave] };
    return r;
  });
  (window as unknown as { entorno: unknown }).entorno = {
    sistema: { copiar },
    clavesSsh: { estado, crear },
  };
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({ render: () => h(NMessageProvider, null, () => h(ClavesSsh)) });
  app.mount(el);
  montados.push({ app, el });
  await asentar();
  return { el, copiar, estado, crear };
}

const porId = (el: HTMLElement, id: string): HTMLElement | null =>
  el.querySelector(`[data-testid="${id}"]`);
const todos = (el: HTMLElement, id: string): HTMLElement[] => [
  ...el.querySelectorAll<HTMLElement>(`[data-testid="${id}"]`),
];
async function escribir(el: HTMLElement, id: string, valor: string): Promise<void> {
  const campo = el.querySelector<HTMLInputElement>(`#${id}`)!;
  campo.value = valor;
  campo.dispatchEvent(new Event('input', { bubbles: true }));
  await nextTick();
}
async function pulsarCrear(el: HTMLElement): Promise<void> {
  porId(el, 'ssh-crear-boton')!.click();
  await asentar();
}

describe('Claves SSH (DOM)', () => {
  it('lista las claves públicas con su huella y deja copiarlas; nada de la privada', async () => {
    const { el, copiar, estado } = await montar();
    expect(estado).toHaveBeenCalledTimes(1);
    expect(porId(el, 'ssh-carpeta')!.textContent).toBe('Carpeta: C:\\Users\\Ana\\.ssh');
    const claves = todos(el, 'ssh-clave');
    expect(claves.map((c) => c.dataset['archivo'])).toEqual(['id_ed25519.pub', 'vieja.pub']);
    expect(claves[0]!.textContent).toContain('ssh-ed25519 · ana@example.com');
    expect(claves[0]!.textContent).toContain('Huella: SHA256:');
    expect(claves[0]!.querySelector('[data-testid="ssh-sin-privada"]')).toBeNull();
    expect(claves[1]!.textContent).toContain('sin etiqueta');
    expect(claves[1]!.querySelector('[data-testid="ssh-sin-privada"]')).not.toBeNull();
    claves[0]!.querySelector<HTMLElement>('[data-testid="ssh-copiar"]')!.click();
    await asentar();
    expect(copiar).toHaveBeenCalledWith(ESTADO.claves[0]!.publica);
    expect(el.textContent).not.toContain('PRIVATE KEY');
  });

  it('sin claves: lo dice, propone id_ed25519 y enseña la guía de GitHub con lo que copiar', async () => {
    const { el, copiar } = await montar({
      estado: { ...ESTADO, existe: false, claves: [], generadorDelSistema: false },
    });
    expect(porId(el, 'ssh-vacio')!.textContent).toContain('Aún no hay claves');
    expect(porId(el, 'ssh-lista')).toBeNull();
    expect(el.querySelector<HTMLInputElement>('#ssh-nombre')!.value).toBe('id_ed25519');
    // Sin generador del sistema no se habla de él.
    expect(porId(el, 'ssh-como')).toBeNull();
    const guia = porId(el, 'ssh-github')!;
    expect(guia.querySelectorAll('ol > li')).toHaveLength(4);
    expect(guia.textContent).toContain('https://github.com/settings/ssh/new');
    porId(el, 'ssh-copiar-orden')!.click();
    await asentar();
    expect(copiar).toHaveBeenCalledWith('ssh -T git@github.com');
    expect(porId(el, 'ssh-copiar-orden')!.getAttribute('aria-label')).toContain('ssh -T');
  });

  it('con claves ya creadas propone un nombre libre y cada campo tiene su etiqueta', async () => {
    const { el } = await montar();
    expect(el.querySelector<HTMLInputElement>('#ssh-nombre')!.value).toBe('id_ed25519_2');
    for (const id of ['ssh-nombre', 'ssh-etiqueta', 'ssh-frase']) {
      expect(el.querySelector(`label[for="${id}"]`)?.textContent?.trim(), id).not.toBe('');
      expect(el.querySelector(`#${id}`), id).not.toBeNull();
    }
    expect(el.querySelector<HTMLInputElement>('#ssh-frase')!.type).toBe('password');
    expect(porId(el, 'ssh-como')!.textContent).toContain('ssh-keygen');
    // La segunda frase solo se pide cuando hay una primera.
    expect(el.querySelector('#ssh-frase2')).toBeNull();
    await escribir(el, 'ssh-frase', FRASE);
    expect(el.querySelector<HTMLInputElement>('#ssh-frase2')!.type).toBe('password');
  });

  it('crear con frase: la envía una vez, la borra de la pantalla y deja copiar la pública nueva', async () => {
    const { el, crear, copiar, estado } = await montar();
    await escribir(el, 'ssh-nombre', 'github');
    await escribir(el, 'ssh-etiqueta', 'ana@example.com');
    await escribir(el, 'ssh-frase', FRASE);
    await escribir(el, 'ssh-frase2', FRASE);
    await pulsarCrear(el);
    expect(crear).toHaveBeenCalledTimes(1);
    expect(crear).toHaveBeenCalledWith({
      nombre: 'github',
      comentario: 'ana@example.com',
      frase: FRASE,
    });
    const hecho = porId(el, 'ssh-hecho')!;
    expect(hecho.textContent).toContain('Clave creada');
    expect(hecho.textContent).toContain('github.pub');
    expect(hecho.textContent).toContain('No la comparta');
    expect(el.querySelector<HTMLInputElement>('#ssh-frase')!.value).toBe('');
    expect(el.querySelector('#ssh-frase2')).toBeNull();
    expect(el.innerHTML).not.toContain(FRASE);
    // La lista se vuelve a leer y ya trae la nueva.
    expect(estado).toHaveBeenCalledTimes(2);
    expect(todos(el, 'ssh-clave').map((c) => c.dataset['archivo'])).toContain('github.pub');
    porId(el, 'ssh-copiar-nueva')!.click();
    await asentar();
    expect(copiar).toHaveBeenCalledWith(clave('github.pub').publica);
  });

  it('avisa junto al botón de lo que no sirve, sin pedir nada', async () => {
    const { el, crear } = await montar();
    await escribir(el, 'ssh-nombre', 'con espacio');
    await pulsarCrear(el);
    expect(porId(el, 'ssh-error')!.textContent).toContain('Ese nombre no sirve');
    expect(porId(el, 'ssh-error')!.getAttribute('role')).toBe('alert');
    await escribir(el, 'ssh-nombre', 'github');
    await escribir(el, 'ssh-frase', 'corta');
    await pulsarCrear(el);
    expect(porId(el, 'ssh-error')!.textContent).toContain('al menos 8 caracteres');
    await escribir(el, 'ssh-frase', FRASE);
    await escribir(el, 'ssh-frase2', 'otra frase distinta');
    await pulsarCrear(el);
    expect(porId(el, 'ssh-error')!.textContent).toContain('no coinciden');
    expect(crear).not.toHaveBeenCalled();
    expect(porId(el, 'ssh-hecho')).toBeNull();
  });

  it('si ya existe, dice que no se tocó y no la da por creada', async () => {
    const { el, crear } = await montar({ crear: () => ({ ok: false, motivo: 'existe' }) });
    await escribir(el, 'ssh-nombre', 'github');
    await pulsarCrear(el);
    expect(crear).toHaveBeenCalledTimes(1);
    expect(porId(el, 'ssh-error')!.textContent).toBe(
      'Ya hay una clave llamada «github». No se ha tocado: elija otro nombre.',
    );
    expect(porId(el, 'ssh-hecho')).toBeNull();
  });

  it('si no se puede leer la carpeta lo dice, y Actualizar lo intenta otra vez', async () => {
    const { el, estado } = await montar({ estado: new Error('No se pudo leer') });
    expect(porId(el, 'ssh-error-lista')!.textContent).toContain('No se pudo leer');
    porId(el, 'ssh-actualizar')!.click();
    await asentar();
    expect(estado).toHaveBeenCalledTimes(2);
  });

  it('en inglés cambia todo', async () => {
    cambiarIdioma('en');
    const { el } = await montar({ crear: () => ({ ok: false, motivo: 'fallo' }) });
    expect(el.textContent).toContain('Your public keys');
    expect(porId(el, 'ssh-crear-boton')!.textContent).toContain('Create key');
    expect(porId(el, 'ssh-github')!.textContent).toContain('How to use it on GitHub');
    await pulsarCrear(el);
    expect(porId(el, 'ssh-error')!.textContent).toBe(
      'The key could not be created. Nothing was changed in your folder.',
    );
  });
});
