import { reactive, ref, shallowReactive } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { aDatosPlanos, api } from '../src/renderer/api';

// `ipcRenderer.invoke` clona los argumentos (clonado estructurado): un Proxy reactivo de Vue no se
// puede clonar y la llamada fallaba con «An object could not be cloned» sin llegar al proceso
// principal (el Chat con un modelo local). El puente de la ventana lo evita para TODAS las llamadas.
afterEach(() => vi.unstubAllGlobals());

describe('datos planos hacia el proceso principal', () => {
  it('un objeto reactivo anidado no se puede clonar, pero su versión plana sí', () => {
    const r = reactive({ sel: { tipo: 'local', motor: 'ollama' }, lista: [{ a: 1 }, [2, 3]] });
    expect(() => structuredClone(r)).toThrow();
    const plano = aDatosPlanos(r);
    expect(() => structuredClone(plano)).not.toThrow();
    expect(plano).toEqual({ sel: { tipo: 'local', motor: 'ollama' }, lista: [{ a: 1 }, [2, 3]] });
  });

  it('un objeto simple que guarda un proxy dentro también se limpia', () => {
    const dentro = reactive({ x: 1 });
    const crudo = { fuera: dentro, otro: shallowReactive({ y: 2 }) };
    expect(() => structuredClone(crudo)).toThrow();
    expect(() => structuredClone(aDatosPlanos(crudo))).not.toThrow();
  });

  it('deja intactos los bytes, las fechas y los valores simples', () => {
    const bytes = new Uint8Array([1, 2, 3]);
    const f = new Date(0);
    expect(aDatosPlanos(bytes)).toBe(bytes);
    expect(aDatosPlanos(f)).toBe(f);
    expect(aDatosPlanos('a')).toBe('a');
    expect(aDatosPlanos(null)).toBeNull();
    expect(aDatosPlanos(undefined)).toBeUndefined();
    expect(aDatosPlanos(7)).toBe(7);
  });

  it('soporta ciclos sin colgarse', () => {
    const a: Record<string, unknown> = { n: 1 };
    a['yo'] = a;
    const p = aDatosPlanos(a);
    expect(p['yo']).toBe(p);
  });

  it('toda llamada de api() entrega a la capa de Electron datos que se pueden clonar', async () => {
    const recibidos: unknown[][] = [];
    const puente = {
      chat: {
        enviar: vi.fn(async (...a: unknown[]) => {
          recibidos.push(structuredClone(a));
          return 'ok';
        }),
      },
      sitios: { guardar: vi.fn(async (...a: unknown[]) => void structuredClone(a)) },
    };
    vi.stubGlobal('window', { entorno: puente });
    const seleccion = ref({ tipo: 'auto' as const });
    const peticion = reactive({ texto: 'hola', seleccion: seleccion.value, imagenes: [] });
    const a = api() as unknown as typeof puente;
    await expect(a.chat.enviar(peticion)).resolves.toBe('ok');
    expect(recibidos[0]).toEqual([{ texto: 'hola', seleccion: { tipo: 'auto' }, imagenes: [] }]);
    await expect(a.sitios.guardar(reactive({ id: 'x', procesos: [{ n: 1 }] }), 'x')).resolves.toBe(
      undefined,
    );
  });
});
