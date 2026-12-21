import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { HabilidadesIa, leerSkillMd } from '../src/ia/habilidades';

let carpeta: string;
beforeEach(async () => (carpeta = await mkdtemp(path.join(tmpdir(), 'wc-hab-'))));
afterEach(() => rm(carpeta, { recursive: true, force: true }));
const nueva = (): HabilidadesIa =>
  new HabilidadesIa({ archivo: () => path.join(carpeta, 'etc', 'habilidades-ia.json') });
const ids = async (h: HabilidadesIa, p: string): Promise<string[]> =>
  (await h.paraPregunta(p)).map((x) => x.id);

describe('habilidades de la IA', () => {
  it('trae guías propias y usa solo las que tocan (y siempre «Sin inventar»)', async () => {
    const h = nueva();
    expect(await ids(h, 'hola')).toEqual(['wc-sin-inventar']);
    expect(await ids(h, 'haz una página web con HTML')).toContain('wc-programar');
    expect(await ids(h, 'me sale un error 500 y no funciona')).toContain('wc-depurar');
    expect(await ids(h, 'corrige la ortografía de esta carta')).toContain('wc-redactar');
    expect(await ids(h, '¿qué es un índice?')).toContain('wc-explicar');
  });

  it('una incluida se apaga, pero no se cambia ni se borra', async () => {
    const h = nueva();
    await h.activar('wc-sin-inventar', false);
    expect(await ids(h, 'hola')).toEqual([]);
    await h.borrar('wc-sin-inventar');
    expect((await h.estado()).lista.some((x) => x.id === 'wc-sin-inventar')).toBe(true);
    await expect(
      Promise.resolve().then(() =>
        h.guardar({
          id: 'wc-sin-inventar',
          nombre: 'x',
          descripcion: '',
          texto: 'y',
          siempre: false,
        }),
      ),
    ).rejects.toMatchObject({ codigo: 'ia.argumento_invalido' });
  });

  it('las propias se guardan, se eligen por tema, se editan y se borran', async () => {
    const h = nueva();
    const e = await h.guardar({
      nombre: 'Facturas Diamante',
      descripcion: 'Preguntas sobre facturas y recibos',
      texto: 'Usa pesos colombianos.',
      siempre: false,
    });
    const id = e.lista.at(-1)!.id;
    expect(await ids(h, 'prepara las facturas de diciembre')).toContain(id);
    expect(await ids(h, 'cuéntame un chiste')).not.toContain(id);
    await h.guardar({ id, nombre: 'F', descripcion: '', texto: 'Otra cosa.', siempre: true });
    // Otra instancia lo lee del disco.
    expect(await ids(nueva(), 'cuéntame un chiste')).toContain(id);
    expect((await h.borrar(id)).lista.some((x) => x.id === id)).toBe(false);
  });

  it('el contexto compartido va en la instrucción y nada con forma de clave se guarda', async () => {
    const h = nueva();
    await h.guardarContexto('  Trabajo con Laravel.  ');
    expect((await h.instrucciones('hola')).at(-1)).toContain('Trabajo con Laravel.');
    const clave = `sk-ant-api03-${'a'.repeat(90)}`;
    await expect(Promise.resolve().then(() => h.guardarContexto(clave))).rejects.toMatchObject({
      codigo: 'ia.combo_datos_sensibles',
    });
    expect(await readFile(path.join(carpeta, 'etc', 'habilidades-ia.json'), 'utf8')).not.toContain(
      'sk-ant',
    );
  });

  it('un archivo dañado no rompe nada', async () => {
    const f = path.join(carpeta, 'mal.json');
    await writeFile(f, '{"propias":[{"id":3},null,"x"],"apagadas":5');
    const h = new HabilidadesIa({ archivo: () => f });
    expect((await h.estado()).lista.every((x) => x.incluida)).toBe(true);
    await writeFile(f, '{"propias":[{"id":3},null,"x"],"apagadas":5}');
    const h2 = new HabilidadesIa({ archivo: () => f });
    expect((await h2.estado()).lista.every((x) => x.incluida)).toBe(true);
  });

  it('lee el formato SKILL.md, también con la descripción en varias líneas', () => {
    expect(
      leerSkillMd(
        '---\r\nname: pdf\r\ndescription: >\r\n  Trabaja con\r\n  archivos PDF\r\n---\r\n# PDF\r\nHaz esto',
      ),
    ).toEqual({ nombre: 'pdf', descripcion: 'Trabaja con archivos PDF', texto: '# PDF\nHaz esto' });
    expect(leerSkillMd('# Mi guía\nPaso uno')).toMatchObject({
      nombre: 'Mi guía',
      descripcion: '',
    });
  });
});
