import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { diccionarios } from '../src/renderer/i18n';
import { PANTALLAS } from '../src/renderer/rutas';
import {
  CAPITULO_DE_PANTALLA,
  capituloDe,
  destinoAyuda,
} from '../src/renderer/utilidades/ayudaContextual';
import {
  buscarEnManual,
  capitulosManual,
  fragmentoDe,
  htmlDeCapitulo,
  ID_INDICE,
  limpiarManual,
  resaltar,
  sinComillasDeCodigo,
} from '../src/renderer/utilidades/manual';

const fuente = (...r: string[]): string =>
  readFileSync(join(__dirname, '..', 'src', 'renderer', ...r), 'utf8');

describe('Ayuda: el manual dentro de la app (G1)', () => {
  it('trae los 16 capítulos numerados más el índice, en orden, con su título', () => {
    const c = capitulosManual();
    expect(c[0]?.id).toBe(ID_INDICE);
    expect(c.filter((x) => x.id !== ID_INDICE)).toHaveLength(16);
    expect(c.map((x) => x.id)).toEqual([...c.map((x) => x.id)].sort());
    for (const x of c) expect(x.titulo.length, x.id).toBeGreaterThan(2);
    expect(c.find((x) => x.id === '05-bases-de-datos')?.titulo).toContain('Bases de datos');
  });

  it('los títulos no llevan comillas invertidas crudas (capítulos ni resultados de búsqueda)', () => {
    for (const x of capitulosManual()) expect(x.titulo, x.id).not.toContain('`');
    const r = buscarEnManual('gestor env');
    for (const x of r) {
      expect(x.titulo).not.toContain('`');
      expect(x.capitulo).not.toContain('`');
    }
    expect(sinComillasDeCodigo('Usar `wolf` y `.env`')).toBe('Usar wolf y .env');
  });

  it('oculta los marcadores [CAPTURA: …] y convierte los enlaces entre capítulos en rutas internas', () => {
    const limpio = limpiarManual(
      'Texto\r\n[CAPTURA: Pantalla Servicios]\r\nMás en [cap](04-proyectos-y-sitios.md#paso-a-paso) y [otro](05-bases-de-datos.md).',
    );
    expect(limpio).not.toContain('CAPTURA');
    expect(limpio).toContain('](#/ayuda/04-proyectos-y-sitios#paso-a-paso)');
    expect(limpio).toContain('](#/ayuda/05-bases-de-datos)');
    for (const c of capitulosManual()) {
      expect(limpiarManual(c.texto), c.id).not.toMatch(/\[CAPTURA:/);
      expect(htmlDeCapitulo(c.id), c.id).not.toMatch(/CAPTURA/);
    }
  });

  it('el render es seguro: el HTML del manual se escapa y los títulos llevan ancla', () => {
    for (const c of capitulosManual()) {
      const html = htmlDeCapitulo(c.id);
      expect(html, c.id).not.toMatch(/<script|<iframe|\son\w+=/i);
    }
    const proy = htmlDeCapitulo('04-proyectos-y-sitios');
    expect(proy).toMatch(/<h2 id="paso-a-paso">/);
    // Los enlaces del índice llevan a la ruta interna de Ayuda.
    expect(htmlDeCapitulo(ID_INDICE)).toContain('href="#/ayuda/01-primeros-pasos"');
  });

  it('busca sin distinguir tildes y da un fragmento con lo buscado', () => {
    const r = buscarEnManual('cambiar el puerto');
    expect(r.length).toBeGreaterThan(0);
    expect(r.every((x) => x.capituloId !== ID_INDICE)).toBe(true);
    expect(r[0]?.contexto.length).toBeGreaterThan(20);
    expect(buscarEnManual('BASE de datos')[0]).toBeDefined();
    expect(buscarEnManual('x')).toEqual([]);
    expect(buscarEnManual('zzqqxxvv ñññ')).toEqual([]);
    const f = fragmentoDe(
      'Una frase larga con la palabra Puerto en medio de otras cosas más',
      'puerto',
      40,
    );
    expect(f.toLowerCase()).toContain('puerto');
  });

  it('el fragmento empieza y acaba en palabras enteras (QA final, M2)', () => {
    const texto =
      'Para instalar extensiones de terceros del catálogo (como Xdebug), pulse Instalar: WolfCore Dev descarga la compilación correcta para su versión de PHP y la verifica.';
    const f = fragmentoDe(texto, 'xdebug', 80);
    const sinPuntos = f.replace(/^…/, '').replace(/…$/, '');
    const palabras = texto.split(/\s+/);
    expect(palabras).toContain(sinPuntos.split(/\s+/)[0]);
    expect(palabras).toContain(sinPuntos.split(/\s+/).at(-1));
    expect(f.toLowerCase()).toContain('xdebug');
  });

  it('resaltar parte el texto en tramos con marca sin tocar tildes ni mayúsculas', () => {
    expect(resaltar('Cambiar el PUERTO aquí', 'puerto')).toEqual([
      { texto: 'Cambiar el ', marca: false },
      { texto: 'PUERTO', marca: true },
      { texto: ' aquí', marca: false },
    ]);
    expect(resaltar('Sin nada', 'zzz')).toEqual([{ texto: 'Sin nada', marca: false }]);
    expect(resaltar('Algo', '')).toEqual([{ texto: 'Algo', marca: false }]);
  });

  it('cada pantalla con ayuda apunta a un capítulo que existe', () => {
    const ids = new Set(capitulosManual().map((c) => c.id));
    for (const [pantalla, cap] of Object.entries(CAPITULO_DE_PANTALLA)) {
      expect(ids.has(cap), `${pantalla} → ${cap}`).toBe(true);
    }
    for (const p of PANTALLAS.filter((x) => x.name !== 'ayuda')) {
      expect(capituloDe(p.name), p.name).not.toBeNull();
    }
    expect(destinoAyuda('doctor')).toEqual({
      name: 'ayuda',
      params: { capitulo: '14-doctor-y-problemas' },
    });
    expect(destinoAyuda('ayuda')).toEqual({ name: 'ayuda' });
  });

  it('la ruta, la entrada de la barra lateral y los textos existen en los 16 idiomas', () => {
    expect(PANTALLAS.find((p) => p.name === 'ayuda')).toMatchObject({
      path: '/ayuda/:capitulo?',
      seccion: 'ayuda',
    });
    const marco = fuente('componentes', 'Marco.vue');
    expect(marco).toContain("item('ayuda')");
    expect(marco).toContain("e.key === 'F1'");
    for (const [id, d] of Object.entries(diccionarios)) {
      expect(d.nav.ayuda, id).toBeTruthy();
      expect(d.ayuda.masEnManual, id).toContain('→');
      expect(d.ayuda.sinResultados('x'), id).toContain('x');
      expect(d.ayuda.resultados(3), id).toContain('3');
      expect(d.barra.volverA('X'), id).toContain('X');
    }
  });
});
