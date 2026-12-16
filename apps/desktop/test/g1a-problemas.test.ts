import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { diccionarios } from '../src/renderer/i18n';

const fuente = (...r: string[]): string =>
  readFileSync(join(__dirname, '..', 'src', 'renderer', ...r), 'utf8');

describe('Inicio: un solo bloque de problemas y un solo verbo (G1)', () => {
  it('I1: los dominios sin registrar son una fila del bloque de problemas, con el verbo «Corregir»', () => {
    expect(fuente('vistas', 'Inicio.vue')).not.toContain('<AvisoHosts');
    expect(fuente('componentes', 'BloqueProblemas.vue')).toContain(
      '<AvisoHosts v-if="p.clave === \'hosts\'" fila />',
    );
    expect(fuente('utilidades', 'problemas.ts')).toContain("clave: 'hosts'");
    expect(diccionarios.es.inicio.hosts.corregir).toBe('Corregir');
    expect(diccionarios.es.doctor.reparar).toBe('Corregir');
    expect(diccionarios.es.inicio.tiles.hostsSinRegistrar(1)).toBe('dominio sin registrar');
    expect(diccionarios.es.inicio.tiles.hostsSinRegistrar(3)).toBe('dominios sin registrar');
    expect(diccionarios.en.inicio.tiles.hostsSinRegistrar(3)).toContain('domains');
  });
});
