import { describe, expect, it } from 'vitest';
import {
  crearClienteIa,
  type ConfigProveedorIa,
  type TipoProveedorIa,
} from '../src/ia/proveedores';

const SISTEMA = 'REGLAS-DEL-SISTEMA';
const USUARIO = 'DATOS-DEL-USUARIO';

/** Fetch falso: guarda el cuerpo enviado y responde con la forma de cada proveedor. */
function falso(tipo: TipoProveedorIa): { cuerpos: Record<string, unknown>[]; fetch: never } {
  const cuerpos: Record<string, unknown>[] = [];
  const respuestas: Record<TipoProveedorIa, unknown> = {
    openai: { choices: [{ message: { content: 'ok' } }] },
    compatible: { choices: [{ message: { content: 'ok' } }] },
    hermes: { choices: [{ message: { content: 'ok' } }] },
    anthropic: { content: [{ type: 'text', text: 'ok' }] },
    gemini: { candidates: [{ content: { parts: [{ text: 'ok' }] } }] },
    ollama: { message: { content: 'ok' } },
  };
  const f = async (_u: string, init: RequestInit): Promise<Response> => {
    cuerpos.push(JSON.parse(String(init.body)) as Record<string, unknown>);
    return new Response(JSON.stringify(respuestas[tipo]), { status: 200 });
  };
  return { cuerpos, fetch: f as never };
}

function config(tipo: TipoProveedorIa): ConfigProveedorIa {
  return {
    id: 'p',
    tipo,
    nombre: 'P',
    urlBase: tipo === 'compatible' ? 'https://api.ejemplo.test/v1' : null,
    modelo: 'm',
  };
}

describe('rol de sistema en los clientes de IA (F10)', () => {
  for (const tipo of ['openai', 'compatible', 'hermes', 'anthropic', 'gemini', 'ollama'] as const) {
    it(`${tipo}: las instrucciones van en el campo propio y el dato en el mensaje del usuario`, async () => {
      const { cuerpos, fetch } = falso(tipo);
      const c = crearClienteIa(config(tipo), fetch);
      await c.mensaje(tipo === 'ollama' ? null : 'clave-de-prueba-0123', 'm', USUARIO, {
        sistema: SISTEMA,
      });
      const cuerpo = JSON.stringify(cuerpos[0]);
      expect(cuerpo).toContain(SISTEMA);
      expect(cuerpo).toContain(USUARIO);
      const b = cuerpos[0]!;
      if (tipo === 'anthropic') expect(b['system']).toBe(SISTEMA);
      else if (tipo === 'gemini') expect(JSON.stringify(b['systemInstruction'])).toContain(SISTEMA);
      else {
        const m = b['messages'] as { role: string; content: string }[];
        expect(m[0]).toEqual({ role: 'system', content: SISTEMA });
        expect(m[1]).toEqual({ role: 'user', content: USUARIO });
      }
    });

    it(`${tipo}: sin sistema el cuerpo no cambia`, async () => {
      const { cuerpos, fetch } = falso(tipo);
      await crearClienteIa(config(tipo), fetch).mensaje(
        tipo === 'ollama' ? null : 'clave-de-prueba-0123',
        'm',
        USUARIO,
      );
      const cuerpo = JSON.stringify(cuerpos[0]);
      expect(cuerpo).not.toMatch(/"system|systemInstruction/);
    });
  }
});
