import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { r19Es } from '../src/renderer/i18n/r19/es';

const leer = (f: string): string =>
  readFileSync(path.join(__dirname, '..', 'src', 'renderer', 'componentes', f), 'utf8');

describe('Aviso de versión que falta y «Reparar todo»', () => {
  it('el aviso no tiene un botón propio: remite a «Reparar todo», que ya la instala', () => {
    const aviso = leer('AvisoRuntimeFaltante.vue');
    expect(aviso).not.toMatch(/<NButton/);
    expect(aviso).toContain('t.faltaPista');
    expect(r19Es.abre.faltaPista).toContain(r19Es.abre.reparar);
  });

  it('«Reparar todo» no repite el ícono de «Reinstalar dependencias»', () => {
    const tarjeta = leer('TarjetaProyecto.vue');
    const reparar =
      /<BotonIcono\s+v-if="listaReparar\.length \|\| faltantes\.length"\s+:icono="(\w+)"/.exec(
        tarjeta,
      );
    expect(reparar?.[1]).toBe('Medkit');
    expect(tarjeta).toMatch(/<NIcon><Construct \/><\/NIcon/);
  });
});
