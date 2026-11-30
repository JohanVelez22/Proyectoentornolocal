import { readFileSync } from 'node:fs';
import path from 'node:path';
import { createPinia, setActivePinia } from 'pinia';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiEntorno, ComboIa } from '../src/shared/api';
import { diccionarios } from '../src/renderer/i18n';
import { PESTANAS_IA } from '../src/renderer/rutas';
import { useIa } from '../src/renderer/stores/ia';
import { hostPrivadoDe } from '../src/renderer/utilidades/ia';

const COMBO: ComboIa = {
  id: 'combo-0a1b2c3d',
  nombre: 'Trabajo',
  proveedorId: 'openai',
  modelo: 'gpt-4o',
  agente: 'claude-code',
  respaldos: ['anthropic'],
  estrategia: 'prioridad',
  plazoSeg: 20,
  topeSeg: 45,
};

function apiFalsa() {
  const ia = {
    combos: vi.fn(async (): Promise<ComboIa[]> => [COMBO]),
    guardarCombo: vi.fn<(c: unknown) => Promise<ComboIa[]>>(async () => [COMBO]),
    borrarCombo: vi.fn(async () => undefined),
  };
  return { ia };
}

describe('store de IA: combos', () => {
  let falsa: ReturnType<typeof apiFalsa>;
  beforeEach(() => {
    setActivePinia(createPinia());
    falsa = apiFalsa();
    vi.stubGlobal('window', { entorno: falsa as unknown as ApiEntorno });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('carga la lista y deja el error en texto si falla', async () => {
    const ia = useIa();
    expect(ia.combos).toBeNull();
    await ia.cargarCombos();
    expect(ia.combos).toEqual([COMBO]);
    expect(ia.errorCombos).toBeNull();
    falsa.ia.combos.mockRejectedValueOnce(new Error('falló'));
    await ia.cargarCombos();
    expect(ia.errorCombos).toBeTruthy();
  });

  it('guardar manda solo ids, nombre y modelo: ningún campo de clave', async () => {
    const ia = useIa();
    await ia.guardarCombo({
      nombre: 'Trabajo',
      proveedorId: 'openai',
      modelo: 'gpt-4o',
      agente: 'claude-code',
      respaldos: ['anthropic'],
    });
    const enviado = falsa.ia.guardarCombo.mock.calls[0]![0] as Record<string, unknown>;
    expect(Object.keys(enviado).sort()).toEqual([
      'agente',
      'modelo',
      'nombre',
      'proveedorId',
      'respaldos',
    ]);
    expect(ia.combos).toEqual([COMBO]);
  });

  it('borrar quita el combo de la lista sin recargar', async () => {
    const ia = useIa();
    await ia.cargarCombos();
    await ia.borrarCombo(COMBO.id);
    expect(falsa.ia.borrarCombo).toHaveBeenCalledWith(COMBO.id);
    expect(ia.combos).toEqual([]);
  });
});

describe('pestañas Combos y Reglas', () => {
  it('están en la ruta y tienen etiqueta en los 16 idiomas', () => {
    expect(PESTANAS_IA).toContain('combos');
    expect(PESTANAS_IA).toContain('reglas');
    for (const [id, d] of Object.entries(diccionarios)) {
      expect(d.iaProyecto.pestanas.combos, id).not.toBe('');
      expect(d.iaProyecto.pestanas.reglas, id).not.toBe('');
    }
  });

  it('los textos con parámetros coinciden en todos los idiomas', () => {
    for (const [id, d] of Object.entries(diccionarios)) {
      expect(d.iaProyecto.reglas.confirmarEscribir('AGENTS.md'), id).toContain('AGENTS.md');
      expect(d.iaProyecto.combos.prueba.respondio('Prov'), id).toContain('Prov');
      expect(d.iaProyecto.combos.aplicarDialogo.conflictos('OPENAI_BASE_URL'), id).toContain(
        'OPENAI_BASE_URL',
      );
    }
  });
});

describe('las pantallas nuevas no manejan claves', () => {
  const dir = path.join(__dirname, '..', 'src', 'renderer', 'componentes');
  for (const f of [
    'PestanaReglas.vue',
    'PestanaCombos.vue',
    'DialogoCombo.vue',
    'DialogoAplicarCombo.vue',
  ]) {
    it(`${f} no llama a canales de claves ni lee Node`, () => {
      const t = readFileSync(path.join(dir, f), 'utf8');
      expect(t).not.toMatch(/guardarClave|estadoClave|borrarClave|escribirEnv\(|node:|require\(/);
    });
  }
});

describe('B5: aviso de URL base hacia un host privado o de enlace local', () => {
  it.each([
    'http://10.0.0.5:8080/v1',
    'https://10.255.255.255/v1',
    'http://172.16.0.1/v1',
    'http://172.31.255.254/v1',
    'http://192.168.1.20:11434',
    'http://169.254.10.10/v1',
    'http://[fc00::1]/v1',
    'http://[fd12:3456::1]/v1',
    'http://[fe80::1]/v1',
    'http://[febf::1]/v1',
    'http://[::ffff:10.0.0.1]/v1',
    'http://0xA000001/v1',
    'http://100.64.0.1/v1',
    'http://100.100.100.100/v1',
    'http://100.127.255.254/v1',
    'http://[::ffff:100.64.0.1]/v1',
  ])('avisa con %s', (url) => {
    expect(hostPrivadoDe(url)).toBe(true);
  });

  it.each([
    'https://api.openai.com/v1',
    'http://127.0.0.1:11434',
    'http://[::1]:1234/v1',
    'http://localhost:1234/v1',
    'http://172.15.0.1/v1',
    'http://172.32.0.1/v1',
    'http://192.169.0.1/v1',
    'http://11.0.0.1/v1',
    'http://100.63.255.255/v1',
    'http://100.128.0.1/v1',
    'http://[2001:db8::1]/v1',
    'http://[fec0::1]/v1',
    '',
    'no es una url',
  ])('no avisa con %s', (url) => {
    expect(hostPrivadoDe(url)).toBe(false);
  });
});

describe('textos de la revisión (M1, B4, B5)', () => {
  it('existen y no están vacíos en los 16 idiomas', () => {
    for (const [id, d] of Object.entries(diccionarios)) {
      expect(d.iaProyecto.hostPrivado, id).not.toBe('');
      expect(d.iaProyecto.reglas.acciones.borrar, id).not.toBe('');
      expect(d.iaProyecto.combos.aplicarDialogo.quitaClave, id).not.toBe('');
      expect(d.iaProyecto.combos.aplicarDialogo.quitarClave, id).not.toBe('');
    }
  });

  it('el diálogo de aplicar manda la huella y pide la confirmación aparte de quitar la clave', () => {
    const t = readFileSync(
      path.join(__dirname, '..', 'src', 'renderer', 'componentes', 'DialogoAplicarCombo.vue'),
      'utf8',
    );
    expect(t).toContain('huella: vista.value!.huella');
    expect(t).toContain('quitarClave');
  });
});
