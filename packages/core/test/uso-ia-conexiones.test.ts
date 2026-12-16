import { mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AsistenteLobo, type DepsLobo } from '../src/lobo/asistente';
import { trocearManual } from '../src/lobo/manual';
import { AlmacenUsoIa } from '../src/ia/usoIa';
import { GestorIa } from '../src/ia/gestorIa';
import { ConfigSchema } from '../src/tipos';

// G2i: cada sitio que habla con un modelo anota su solicitud con el origen correcto.
const AHORA = Date.UTC(2026, 10, 30, 15, 0, 0);
let carpeta = '';
let uso: AlmacenUsoIa;
beforeEach(() => {
  carpeta = mkdtempSync(path.join(os.tmpdir(), 'uso-ia-con-'));
  uso = new AlmacenUsoIa({ archivo: path.join(carpeta, 'uso-ia.json'), ahora: () => AHORA });
});
afterEach(async () => {
  await uso.vaciar();
  rmSync(carpeta, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
});

const MANUAL = [
  { id: '05-bases', texto: '# 05 · Bases de datos\n\n## Crear una base\n\nPulse «Nueva base».' },
];

function lobo(): AsistenteLobo {
  const deps: DepsLobo = {
    proveedores: async () => [],
    manual: () => trocearManual(MANUAL),
    estado: async () => ({ version: '1', servicios: [], proyectos: [], basesCantidad: 0 }),
    modelosLocales: async () => ['llama3.2:3b'],
    puertoOllama: () => 11434,
    fetch: async () =>
      new Response(
        JSON.stringify({
          message: { content: 'Pulse Nueva base.' },
          prompt_eval_count: 30,
          eval_count: 5,
        }),
        {
          status: 200,
        },
      ),
    uso,
  };
  return new AsistenteLobo(deps);
}
const PET = { pregunta: '¿Cómo creo una base de datos?', proveedorId: null, idioma: 'es' } as const;

describe('el historial de uso en Zen-Pas y Telegram', () => {
  it('Zen-Pas anota «zenpas», local y sin guardar la pregunta; Telegram anota «telegram»', async () => {
    const l = lobo();
    await l.preguntar(PET, null);
    await l.preguntar({ ...PET, origen: 'telegram' }, null);
    await vi_esperar(2);
    const e = await uso.entradas();
    expect(e.map((x) => x.origen)).toEqual(['zenpas', 'telegram']);
    expect(e[0]).toMatchObject({
      proveedor: 'Ollama',
      modelo: 'llama3.2:3b',
      local: true,
      ok: true,
    });
    expect(JSON.stringify(e)).not.toContain('creo una base');
  });
});

async function vi_esperar(n: number): Promise<void> {
  for (let i = 0; i < 200; i++) {
    if ((await uso.entradas()).length >= n) return;
    await new Promise((r) => setTimeout(r, 5));
  }
}

describe('GestorIa.opcionesUso', () => {
  it('da las opciones con el origen pedido y nada si no hay historial', () => {
    const base = {
      leerConfig: async () => ConfigSchema.parse({}),
      modificarConfig: async () => undefined,
      versionado: async () => null,
      carpetaRespaldos: () => carpeta,
    };
    expect(new GestorIa(base).opcionesUso('chat')).toEqual({});
    expect(new GestorIa({ ...base, uso }).opcionesUso('combo')).toEqual({
      uso: { registro: uso, origen: 'combo' },
    });
  });
});
