import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { diccionarios } from '../src/renderer/i18n';
import { avisoIniciarTodo } from '../src/renderer/utilidades/iniciarTodo';
import { textoVersionHerramienta } from '../src/renderer/utilidades/version';

const fuente = (...p: string[]): string =>
  readFileSync(path.join(__dirname, '..', 'src', 'renderer', ...p), 'utf8');

describe('ancho único de las vistas', () => {
  it('Marco usa var(--wc-ancho-vista) y el token vale 1600px', () => {
    expect(fuente('componentes', 'Marco.vue')).toMatch(
      /\.contenido-interno\)\s*\{[^}]*max-width:\s*var\(--wc-ancho-vista\)/,
    );
    expect(fuente('estilos.css')).toMatch(/--wc-ancho-vista:\s*1600px/);
    expect(fuente('componentes', 'Marco.vue')).not.toContain('1180px');
  });

  it('ninguna otra vista fija un max-width de contenedor mayor de 760px (Ajustes lo calcula aparte)', () => {
    const vistas = ['Inicio', 'Servicios', 'Proyectos', 'Tuneles', 'Correo', 'Herramientas', 'Ia'];
    for (const v of vistas) {
      const css = fuente('vistas', `${v}.vue`);
      for (const m of css.matchAll(/max-width:\s*(\d+)px/g)) {
        // Los @media/@container usan max-width como condición, no como ancho de contenedor.
        const antes = css.slice(Math.max(0, m.index! - 40), m.index!);
        if (/@(media|container)[^{]*\($/.test(antes) || /@(media|container)/.test(antes)) continue;
        expect(Number(m[1]), `${v}: max-width ${m[1]}px`).toBeLessThanOrEqual(760);
      }
    }
  });
});

describe('separador del disco', () => {
  it('ningún idioma tiene « · » entre la unidad y el espacio libre', () => {
    expect(Object.keys(diccionarios)).toHaveLength(22);
    for (const [id, d] of Object.entries(diccionarios)) {
      const t = d.panel.discos.libre('C:', '382 GB', 45);
      expect(t, id).not.toContain(' · ');
      expect(t, id).toMatch(/^C: \S/);
      expect(t, id).toContain('382 GB');
      expect(t, id).toMatch(/45/);
    }
  });
});

describe('«sin instalar» no se repite en las tarjetas de herramientas', () => {
  it('textoVersionHerramienta devuelve null si no hay versión', () => {
    expect(textoVersionHerramienta(null)).toBeNull();
    expect(textoVersionHerramienta(undefined)).toBeNull();
    expect(textoVersionHerramienta('')).toBeNull();
    expect(textoVersionHerramienta('   ')).toBeNull();
    expect(textoVersionHerramienta('2.8.1')).toBe('2.8.1');
  });

  it('la tarjeta dice «No instalado» en el estado y ya no escribe «sin instalar» como versión', () => {
    const vue = fuente('componentes', 'TarjetaHerramienta.vue');
    expect(vue).toContain('textoVersionHerramienta(version)');
    expect(vue).not.toContain('sinVersion');
    for (const [id, d] of Object.entries(diccionarios)) {
      expect(d.servicios.composer.noInstalado, id).toBeTruthy();
      expect(Object.hasOwn(d.servicios.composer, 'sinVersion'), id).toBe(false);
    }
    expect(diccionarios.es.servicios.composer.noInstalado).toBe('No instalado');
  });
});

describe('aviso de «Iniciar todo»', () => {
  it('avisoIniciarTodo: «nada» solo con cero por arrancar (cuenta servicios y procesos de proyecto)', () => {
    expect(avisoIniciarTodo(0)).toBe('nada');
    expect(avisoIniciarTodo(1)).toBeNull();
    expect(avisoIniciarTodo(7)).toBeNull();
  });

  it('Servicios lo muestra como texto visible junto al botón, no solo como title', () => {
    const vue = fuente('vistas', 'Servicios.vue');
    expect(vue).toContain('avisoIniciarTodo(servicios.resumen.porArrancar)');
    expect(vue).toMatch(/<span[^>]*class="aviso-nada"[^>]*role="status"/);
    expect(vue).toContain('t.sinParaEncenderTodo');
    expect(vue).not.toContain('t.sinParaEncender"');
    expect(vue).not.toMatch(/:title="[^"]*sinParaEncender/);
  });

  it('el texto es el de sinParaEncenderTodo y no menciona «servicios instalados»; la clave vieja ya no existe', () => {
    for (const [id, d] of Object.entries(diccionarios)) {
      const s = d.servicios as unknown as Record<string, unknown>;
      expect(typeof s['sinParaEncenderTodo'], id).toBe('string');
      expect(s['sinParaEncenderTodo'] as string, id).toBeTruthy();
      expect(Object.hasOwn(s, 'sinParaEncender'), id).toBe(false);
    }
    const es = diccionarios.es.servicios.sinParaEncenderTodo;
    // G1: explica por qué no hay nada y cómo encender lo demás (el botón no «está roto»).
    expect(es).toBe(
      'No hay nada pendiente: Nginx, el PHP y las bases de sus proyectos ya están encendidos o no están instalados. Los demás servicios se encienden con su botón «Encender».',
    );
    expect(es).not.toContain('servicios instalados');
  });
});
