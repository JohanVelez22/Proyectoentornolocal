import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { diccionarios } from '../src/renderer/i18n';
import { GUIA_BOTONES } from '../src/renderer/utilidades/guiaBotones';

const fuente = (...r: string[]): string =>
  readFileSync(join(__dirname, '..', 'src', 'renderer', ...r), 'utf8');

/** Etiquetas `<NButton …>` (con sus atributos) de un componente. */
function botones(src: string): string[] {
  return [...src.matchAll(/<NButton\b[^>]*?>/gs)].map((m) => m[0]);
}

describe('guía de botones (F2, auditoría I2): la guía', () => {
  it('define tres roles, tres tamaños y un icono por verbo', () => {
    expect(Object.keys(GUIA_BOTONES.roles).sort()).toEqual([
      'peligro',
      'principal',
      'secundario',
      'texto',
    ]);
    expect(GUIA_BOTONES.tamanos).toEqual({
      tarjeta: 'small',
      barra: 'medium',
      estadoVacio: 'large',
    });
    expect(GUIA_BOTONES.iconos.instalar).toBe('CloudDownloadOutline');
    expect(Object.values(GUIA_BOTONES.iconos)).toHaveLength(
      new Set(Object.values(GUIA_BOTONES.iconos)).size,
    );
  });
});

describe('guía de botones: Versiones y IA › Agentes', () => {
  it('«Instalar» de una versión es secundario, de 28 px y con el icono del verbo', () => {
    const s = fuente('componentes', 'FilaVersion.vue');
    expect(s).not.toContain('size="tiny"');
    expect(s).toContain(GUIA_BOTONES.iconos.instalar);
    const instalar = botones(s).find(
      (b) => b.includes("emit('instalar')") || b.includes('t.instalar'),
    );
    expect(instalar).toMatch(/size="small"/);
    expect(instalar).toMatch(/\sghost\b/);
  });

  it('la tarjeta de agente no usa botones de 22 px y «Conectar» va en azul, distinta de «Abrir» (P2)', () => {
    const s = fuente('componentes', 'TarjetaAgente.vue');
    expect(s).not.toContain('size="tiny"');
    const conectar = [...s.matchAll(/<NButton[^>]*emit\('conectar'\)[^>]*>/gs)][0]?.[0] ?? '';
    expect(conectar).toContain('type="info"');
    expect(conectar).not.toContain('quaternary');
    expect(s).toContain(GUIA_BOTONES.iconos.conectar);
  });
});

describe('guía de botones: Correo y Ajustes', () => {
  it('ningún botón de acción de Correo ni de las secciones de Ajustes es de 22 px', () => {
    for (const f of [
      ['vistas', 'Correo.vue'],
      ['vistas', 'Ajustes.vue'],
      ['componentes', 'SeccionPerfiles.vue'],
      ['componentes', 'SeccionMcp.vue'],
      ['componentes', 'SeccionCli.vue'],
    ]) {
      expect(fuente(...f), f.join('/')).not.toContain('size="tiny"');
    }
  });

  it('todos los botones de Ajustes y de sus secciones declaran tamaño (28 px dentro de tarjetas)', () => {
    for (const f of [
      ['vistas', 'Ajustes.vue'],
      ['componentes', 'SeccionPerfiles.vue'],
    ]) {
      const sin = botones(fuente(...f)).filter((b) => !b.includes('size='));
      expect(sin, f.join('/')).toEqual([]);
    }
  });

  it('Perfiles: «Exportar» es el único relleno (la acción principal) y «Importar» y «Tomar una ahora» son secundarios', () => {
    const b = botones(fuente('componentes', 'SeccionPerfiles.vue'));
    const principal = b.filter((x) => /type="(primary|success)"/.test(x) && !/\sghost\b/.test(x));
    expect(principal).toHaveLength(1);
    expect(principal[0]).toContain("ocupado('exportar')");
    for (const clave of ['mostrarAsistente = true', 'tomarInstantanea']) {
      const x = b.find((y) => y.includes(clave));
      expect(x, clave).toMatch(/\sghost\b/);
    }
  });
});

describe('guía de botones: Cliente HTTP con menú «Más ▾»', () => {
  const s = fuente('componentes', 'herramientas', 'ClienteHttp.vue');

  it('«Guardar» sigue siendo secundario y las otras tres acciones salen del menú', () => {
    expect(s).toContain('<MenuDesplegable');
    const b = botones(s);
    const guardar = b.find((x) => x.includes('@click="guardar"'));
    expect(guardar).toMatch(/\sghost\b/);
    for (const accion of ['nueva', 'copiarCurl', 'importando = true']) {
      expect(
        b.some((x) => x.includes(`@click="${accion}"`)),
        `${accion} ya no es un botón de la fila`,
      ).toBe(false);
    }
  });

  it('las opciones del menú llaman a las mismas funciones que los botones de antes', () => {
    expect(s).toMatch(/case 'nueva':\s*nueva\(\)/);
    expect(s).toMatch(/case 'copiar':\s*void copiarCurl\(\)|case 'copiar':\s*copiarCurl\(\)/);
    expect(s).toMatch(/case 'importar':\s*importando\.value = true/);
  });

  it('«Más» existe en los 16 idiomas', () => {
    for (const [id, d] of Object.entries(diccionarios)) {
      expect(d.herramientas.clienteHttp.mas.length, id).toBeGreaterThan(1);
    }
  });
});
