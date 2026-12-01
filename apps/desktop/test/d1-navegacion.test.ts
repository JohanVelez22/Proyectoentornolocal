import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { destinoIa } from '../src/renderer/rutas';
import { herramientaDeAviso } from '../src/renderer/utilidades/destinoAviso';
import { resolverHerramienta } from '../src/renderer/utilidades/herramientasSecciones';
import { textoAviso } from '../src/shared/textosAvisos';
import { IDIOMAS } from '../src/shared/idiomas';

const fuente = (...p: string[]): string =>
  readFileSync(join(__dirname, '..', 'src', 'renderer', ...p), 'utf8');

describe('F11: la tarjeta «Modelos de IA» de Inicio abre Modelos locales', () => {
  it('la ruta lleva la pestaña local', () => {
    expect(destinoIa('local')).toEqual({ name: 'ia', params: { pestana: 'local' } });
  });

  it('Inicio y Lobo la usan (no la primera pestaña, Agentes)', () => {
    const inicio = fuente('vistas/Inicio.vue');
    expect(inicio).toMatch(/clave: 'ia',[\s\S]*?destino: destinoIa\('local'\)/);
    expect(fuente('componentes/Lobo.vue')).toContain(
      '@ir-a-local="router.push(destinoIa(\'local\'))"',
    );
  });
});

describe('F12: el aviso de un disco abre «Salud de discos»', () => {
  it('un aviso de salud de disco abre la herramienta, también los guardados con la ruta vieja', () => {
    expect(herramientaDeAviso({ tipo: 'salud-disco', accion: { ruta: 'basesDeDatos' } })).toBe(
      'saludDiscos',
    );
    expect(
      herramientaDeAviso({
        tipo: 'salud-disco',
        accion: { ruta: 'herramientas', foco: 'saludDiscos' },
      }),
    ).toBe('saludDiscos');
    expect(resolverHerramienta('saludDiscos')).not.toBeNull();
  });

  it('un aviso de otra herramienta solo abre ids que existen', () => {
    expect(
      herramientaDeAviso({ tipo: 'otro', accion: { ruta: 'herramientas', foco: 'puertos' } }),
    ).toBe('puertos');
    expect(
      herramientaDeAviso({ tipo: 'otro', accion: { ruta: 'herramientas', foco: 'nada' } }),
    ).toBeNull();
    expect(
      herramientaDeAviso({ tipo: 'otro', accion: { ruta: 'proyectos', foco: 'x' } }),
    ).toBeNull();
    expect(herramientaDeAviso({ tipo: 'otro' })).toBeNull();
  });

  it('el texto del aviso no manda «abrir WolfCore Dev» estando dentro de la aplicación (16 idiomas)', () => {
    for (const { id } of IDIOMAS) {
      const t = textoAviso(id, {
        tipo: 'salud-disco',
        codigo: 'avisos.disco_salud',
        datos: { estado: 'atencion', modelo: 'Disco X' },
      } as never);
      expect(t.cuerpo, id).not.toMatch(/WolfCore Dev/);
      expect(t.cuerpo, id).toContain('Disco X');
    }
  });

  it('Marco abre la herramienta del aviso antes de buscar una ruta', () => {
    const marco = fuente('componentes/Marco.vue');
    const abrir =
      /function abrirAviso\(a: Aviso\): void \{[\s\S]*?const ruta = a\.accion\?\.ruta;/.exec(
        marco,
      )?.[0];
    expect(abrir).toContain('herramientaDeAviso(a)');
    expect(abrir).toContain('solicitudes.herramienta = herramienta');
  });
});
