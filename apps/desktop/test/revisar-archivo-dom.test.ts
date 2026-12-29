// @vitest-environment happy-dom
import { createPinia } from 'pinia';
import { NDialogProvider, NMessageProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type {
  ArchivoRevisado,
  ResultadoAntivirusLocal,
  ResultadoVirusTotal,
} from '../src/shared/api';
import RevisarArchivo from '../src/renderer/componentes/herramientas/RevisarArchivo.vue';
import { cambiarIdioma, textos } from '../src/renderer/i18n';

// Revisar archivo con una API simulada: no se lee, analiza, sube ni mueve ningún archivo real.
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

async function asentar(): Promise<void> {
  for (let i = 0; i < 10; i++) await nextTick();
  await new Promise((r) => setTimeout(r, 0));
  for (let i = 0; i < 4; i++) await nextTick();
}

const ARCHIVO: ArchivoRevisado = {
  id: '0b8f1d2e-3c4a-4b5c-8d6e-7f8091a2b3c4',
  nombre: 'factura.pdf.exe',
  ruta: 'C:\\Descargas\\factura.pdf.exe',
  extension: 'exe',
  tamano: 2048,
  sha256: 'b'.repeat(64),
  tipo: 'pe',
  senales: [{ codigo: 'dobleExtension', nivel: 'alta', dato: 'pdf.exe' }],
  origen: { zona: 3, sitio: 'descargas.ejemplo.com' },
};

const VT_MALICIOSO: ResultadoVirusTotal = {
  ok: true,
  conocido: true,
  datos: {
    estadisticas: { malicioso: 30, sospechoso: 1, inofensivo: 0, sinDetectar: 39, total: 75 },
    detecciones: [
      { motor: 'MotorA', categoria: 'malicious', resultado: 'Trojan.Agent' },
      { motor: 'MotorB', categoria: 'suspicious', resultado: null },
    ],
    etiqueta: 'trojan.agent/x',
    categorias: [{ categoria: 'trojan', votos: 20 }],
    familias: ['agent'],
    nombre: 'factura.exe',
    tipo: 'Win32 EXE',
    primeraVez: 1_700_000_000_000,
    ultimoAnalisis: 1_700_100_000_000,
    reputacion: -40,
    firma: null,
  },
};

async function montar(
  o: {
    clave?: boolean;
    antivirus?: ResultadoAntivirusLocal;
    vt?: ResultadoVirusTotal;
  } = {},
) {
  const api = {
    estado: vi.fn(async () => ({
      motor: 'defender' as const,
      antivirus: true,
      instalar: [],
      clave: { configurada: o.clave ?? false, final: o.clave ? 'abcd' : null },
      cifrado: true,
    })),
    elegir: vi.fn(async () => ({ ok: true as const, archivo: ARCHIVO })),
    soltado: vi.fn(async () => ({ ok: true as const, archivo: ARCHIVO })),
    antivirus: vi.fn(async () => o.antivirus ?? { estado: 'limpio', motor: 'defender' }),
    virusTotal: vi.fn(async () => o.vt ?? { ok: true, conocido: false }),
    subir: vi.fn(async () => ({ ok: true, analisis: 'YWJjZGVmZ2g=' })),
    analisis: vi.fn(async () => ({ ok: true, estado: 'enCola' })),
    cancelar: vi.fn(async () => undefined),
    papelera: vi.fn(async () => ({ ok: true })),
    abrirCarpeta: vi.fn(async () => ({ ok: true })),
    verEnVirusTotal: vi.fn(async () => ({ ok: true })),
    guardarClave: vi.fn(async (clave: string) =>
      clave === 'mala'
        ? { ok: false, motivo: 'formato' }
        : { ok: true, clave: { configurada: true, final: 'abcd' } },
    ),
    borrarClave: vi.fn(async () => ({ configurada: false, final: null })),
  };
  const abrirUrl = vi.fn(async () => undefined);
  (window as unknown as { entorno: unknown }).entorno = {
    sistema: { copiar: vi.fn(async () => undefined), abrirUrl },
    revisarArchivo: api,
  };
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NDialogProvider, null, () => h(NMessageProvider, null, () => h(RevisarArchivo))),
  });
  app.use(createPinia());
  app.mount(el);
  montados.push({ app, el });
  await asentar();
  return { el, api, abrirUrl };
}

const porId = (el: HTMLElement, id: string): HTMLElement | null =>
  el.querySelector(`[data-testid="${id}"]`);

const t = textos.p8.revisarArchivo;

describe('Revisar archivo: la pantalla', () => {
  it('empieza con la zona para soltar y el botón de elegir', async () => {
    const { el } = await montar();
    expect(el.textContent).toContain(t.intro);
    expect(porId(el, 'revisar-soltar')).not.toBeNull();
    expect(porId(el, 'revisar-veredicto')).toBeNull();
  });

  it('el resultado de un archivo nunca se enseña sobre otro elegido después', async () => {
    const { el, api } = await montar();
    let tarde!: (r: unknown) => void;
    api.antivirus.mockImplementationOnce(() => new Promise((r) => (tarde = r)) as never);
    porId(el, 'revisar-elegir')!.click();
    await asentar();
    api.elegir.mockResolvedValueOnce({
      ok: true,
      archivo: { ...ARCHIVO, id: '1b8f1d2e-3c4a-4b5c-8d6e-7f8091a2b3c4', nombre: 'otro.exe' },
    });
    api.antivirus.mockImplementationOnce(() => new Promise(() => undefined) as never);
    porId(el, 'revisar-otro')!.click();
    await asentar();
    porId(el, 'revisar-elegir')!.click();
    await asentar();
    expect(el.textContent).toContain('otro.exe');
    expect(api.cancelar).toHaveBeenCalled();
    expect(api.antivirus).toHaveBeenCalledTimes(2);
    tarde({ estado: 'limpio', motor: 'defender' });
    await asentar();
    expect(el.textContent).not.toContain(t.antivirus.limpio(t.motores.defender));
  });

  it('elige, revisa con el antivirus y muestra el veredicto con las señales', async () => {
    const { el, api } = await montar();
    porId(el, 'revisar-elegir')!.click();
    await asentar();
    expect(api.elegir).toHaveBeenCalledTimes(1);
    expect(api.antivirus).toHaveBeenCalledWith(ARCHIVO.id);
    // Sin clave no se consulta VirusTotal.
    expect(api.virusTotal).not.toHaveBeenCalled();
    const v = porId(el, 'revisar-veredicto')!;
    // Defender limpio, pero la doble extensión lo hace sospechoso.
    expect(v.dataset['veredicto']).toBe('sospechoso');
    expect(v.textContent).toContain(t.veredicto.titulos.sospechoso);
    expect(porId(el, 'revisar-huella')!.textContent).toBe(ARCHIVO.sha256);
    expect(porId(el, 'revisar-ruta')!.textContent).toBe(ARCHIVO.ruta);
    expect(porId(el, 'revisar-origen')!.textContent).toContain('descargas.ejemplo.com');
    expect(el.querySelectorAll('[data-testid="revisar-senal"]')).toHaveLength(1);
    expect(porId(el, 'revisar-guardar-clave')).not.toBeNull();
  });

  it('con clave: contadores, tipo de amenaza y motores plegables; veredicto malicioso', async () => {
    const { el, api } = await montar({ clave: true, vt: VT_MALICIOSO });
    porId(el, 'revisar-elegir')!.click();
    await asentar();
    expect(api.virusTotal).toHaveBeenCalledWith(ARCHIVO.id);
    expect(porId(el, 'revisar-veredicto')!.dataset['veredicto']).toBe('malicioso');
    expect(porId(el, 'revisar-contadores')!.textContent).toContain('30');
    expect(porId(el, 'revisar-categorias')!.textContent).toContain(t.categorias.trojan.nombre);
    const motores = porId(el, 'revisar-motores')!;
    expect(motores.tagName).toBe('DETAILS');
    expect(motores.textContent).toContain('MotorA');
  });

  it('VirusTotal sin cuota: mensaje claro', async () => {
    const { el } = await montar({ clave: true, vt: { ok: false, motivo: 'cuota' } });
    porId(el, 'revisar-elegir')!.click();
    await asentar();
    expect(porId(el, 'revisar-vt-fallo')!.textContent).toContain(t.vt.fallos.cuota);
  });

  it('Defender detecta una amenaza: malicioso con su nombre', async () => {
    const { el } = await montar({
      antivirus: {
        estado: 'amenaza',
        motor: 'defender',
        amenazas: ['Ransom:Win32/Prueba'],
        categorias: ['ransomware'],
      },
    });
    porId(el, 'revisar-elegir')!.click();
    await asentar();
    expect(porId(el, 'revisar-veredicto')!.dataset['veredicto']).toBe('malicioso');
    expect(porId(el, 'revisar-motivos')!.textContent).toContain('Ransom:Win32/Prueba');
  });

  it('guardar clave: formato malo avisa; buena consulta VirusTotal', async () => {
    const { el, api } = await montar();
    porId(el, 'revisar-elegir')!.click();
    await asentar();
    const input = el.querySelector('#revisar-clave-vt') as HTMLInputElement;
    input.value = 'mala';
    input.dispatchEvent(new Event('input'));
    await asentar();
    porId(el, 'revisar-guardar-clave')!.click();
    await asentar();
    expect(porId(el, 'revisar-clave-error')!.textContent).toContain(t.vt.claveFormato);
    input.value = 'a'.repeat(64);
    input.dispatchEvent(new Event('input'));
    await asentar();
    porId(el, 'revisar-guardar-clave')!.click();
    await asentar();
    expect(api.guardarClave).toHaveBeenLastCalledWith('a'.repeat(64));
    expect(api.virusTotal).toHaveBeenCalledTimes(1);
  });

  it('la papelera pide confirmación; la subida la confirma el diálogo nativo del proceso principal', async () => {
    const { el, api } = await montar({ clave: true });
    porId(el, 'revisar-elegir')!.click();
    await asentar();
    porId(el, 'revisar-papelera')!.click();
    await asentar();
    expect(api.papelera).not.toHaveBeenCalled();
    expect(document.body.textContent).toContain(t.acciones.confirmarTitulo);
    // La subida va al proceso principal, que abre su propio diálogo; si se cancela, sin aviso.
    api.subir.mockResolvedValueOnce({ ok: false, motivo: 'cancelado' } as never);
    porId(el, 'revisar-subir')!.click();
    await asentar();
    expect(api.subir).toHaveBeenCalledWith(ARCHIVO.id, true);
    expect(porId(el, 'revisar-subida-aviso')).toBeNull();
  });

  it('ver en VirusTotal y abrir carpeta solo mandan el id; revisar otro vuelve al principio', async () => {
    const { el, api } = await montar();
    porId(el, 'revisar-elegir')!.click();
    await asentar();
    porId(el, 'revisar-ver-vt')!.click();
    porId(el, 'revisar-abrir-carpeta')!.click();
    await asentar();
    expect(api.verEnVirusTotal).toHaveBeenCalledWith(ARCHIVO.id);
    expect(api.abrirCarpeta).toHaveBeenCalledWith(ARCHIVO.id);
    porId(el, 'revisar-otro')!.click();
    await asentar();
    expect(porId(el, 'revisar-soltar')).not.toBeNull();
  });

  it('un archivo demasiado grande se explica con el límite', async () => {
    const { el, api } = await montar();
    api.elegir.mockResolvedValueOnce({ ok: false, motivo: 'grande' } as never);
    porId(el, 'revisar-elegir')!.click();
    await asentar();
    expect(porId(el, 'revisar-error')!.textContent).toContain('650');
  });
});
