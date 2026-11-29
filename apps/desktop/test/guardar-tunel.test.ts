import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { motivoNoGuardar, type EntradaGuardarTunel } from '../src/renderer/utilidades/guardarTunel';

const base: EntradaGuardarTunel = {
  elegido: 'cloudflare-rapido',
  nombre: '',
  dominio: '',
  cuentaConectada: false,
  token: '',
  tokenGuardado: false,
};

describe('Guardar en las opciones del túnel (G0)', () => {
  it('el diálogo tiene un botón Guardar en el pie, además de Cerrar', () => {
    const vue = readFileSync(
      join(__dirname, '../src/renderer/componentes/DialogoTunel.vue'),
      'utf8',
    );
    const pie = vue.slice(vue.indexOf('<template #footer>'));
    expect(pie).toContain('data-testid="tunel-guardar"');
    expect(pie).toContain('@click="guardar"');
    expect(pie).toContain('textos.acciones.cerrar');
  });

  it('el túnel rápido y Tailscale se guardan sin más datos', () => {
    expect(motivoNoGuardar(base)).toBeNull();
    expect(motivoNoGuardar({ ...base, elegido: 'tailscale' })).toBeNull();
  });

  it('ngrok y Expose piden un token válido o uno ya guardado', () => {
    for (const elegido of ['ngrok', 'expose'] as const) {
      const e = { ...base, elegido };
      expect(motivoNoGuardar(e)).toBe('token');
      expect(motivoNoGuardar({ ...e, tokenGuardado: true })).toBeNull();
      expect(motivoNoGuardar({ ...e, token: 'corto con espacios' })).toBe('token_invalido');
      expect(motivoNoGuardar({ ...e, token: `2abc${'d'.repeat(30)}` })).toBeNull();
    }
  });

  it('el túnel con nombre pide cuenta, nombre y dominio válidos', () => {
    const e = { ...base, elegido: 'cloudflare-nombre' as const };
    expect(motivoNoGuardar(e)).toBe('cuenta');
    const c = { ...e, cuentaConectada: true };
    expect(motivoNoGuardar(c)).toBe('nombre');
    expect(motivoNoGuardar({ ...c, nombre: 'Mal Nombre!' })).toBe('nombre');
    expect(motivoNoGuardar({ ...c, nombre: 'wolf-dev' })).toBe('dominio');
    expect(motivoNoGuardar({ ...c, nombre: 'wolf-dev', dominio: 'demo.midominio.com' })).toBeNull();
  });
});
