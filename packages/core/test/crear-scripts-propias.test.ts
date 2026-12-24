import { existsSync, readdirSync } from 'node:fs';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { MotorPreparado } from '../src/chat/servicio';
import { CrearScripts, MAX_ADAPTAR_IA, pedidoAdaptarIa } from '../src/crearScripts/crearScripts';
import {
  FORMATO_EXPORTACION_PROPIAS,
  leerExportacionPropias,
  PlantillasPropias,
} from '../src/crearScripts/propias';
import {
  cuerpoParaTipo,
  esqueletoScript,
  LIMITES_PROPIAS,
  limpiarDescripcionPropia,
  limpiarNombrePropia,
  nombreLibrePropia,
} from '../src/crearScripts/propiasFormato';
import { simularScript } from '../src/crearScripts/simulador';
import { MAX_BYTES_SCRIPT } from '../src/crearScripts/tipos';

/**
 * Plantillas propias de «Crear scripts»: siempre sobre una carpeta temporal, nunca sobre los datos
 * reales de la app.
 */
const temporales: string[] = [];
afterEach(async () => {
  for (const t of temporales.splice(0)) await fs.rm(t, { recursive: true, force: true });
});

async function almacen(): Promise<{ p: PlantillasPropias; ruta: string; base: string }> {
  const base = await fs.mkdtemp(path.join(os.tmpdir(), 'wolfcore-propias-'));
  temporales.push(base);
  const ruta = path.join(base, 'etc', 'plantillas-scripts.json');
  let t = 1_000;
  return { p: new PlantillasPropias({ ruta, ahora: () => (t += 1000) }), ruta, base };
}

const exportacion = (plantillas: unknown, extra: Record<string, unknown> = {}): string =>
  JSON.stringify({ formato: FORMATO_EXPORTACION_PROPIAS, version: 1, plantillas, ...extra });

describe('plantillas propias: reglas puras', () => {
  it('nombres y descripciones: una línea, sin controles, con su tope', () => {
    expect(limpiarNombrePropia('  Copia   diaria ')).toBe('Copia diaria');
    expect(limpiarNombrePropia('')).toBeNull();
    expect(limpiarNombrePropia('a\nb')).toBeNull();
    expect(limpiarNombrePropia('x'.repeat(LIMITES_PROPIAS.nombre + 1))).toBeNull();
    expect(limpiarNombrePropia(42)).toBeNull();
    expect(limpiarDescripcionPropia(undefined)).toBe('');
    expect(limpiarDescripcionPropia('a\u0007')).toBeNull();
    expect(limpiarDescripcionPropia('y'.repeat(LIMITES_PROPIAS.descripcion + 1))).toBeNull();
  });

  it('un nombre repetido recibe (2), (3)… sin pasarse de largo', () => {
    expect(nombreLibrePropia('Copia', ['otra'])).toBe('Copia');
    expect(nombreLibrePropia('Copia', ['copia'])).toBe('Copia (2)');
    expect(nombreLibrePropia('Copia (2)', ['Copia', 'Copia (2)'])).toBe('Copia (3)');
    const largo = 'n'.repeat(LIMITES_PROPIAS.nombre);
    const libre = nombreLibrePropia(largo, [largo]);
    expect(libre.length).toBeLessThanOrEqual(LIMITES_PROPIAS.nombre);
    expect(libre.endsWith(' (2)')).toBe(true);
  });

  it('.bat y .cmd comparten cuerpo; si falta la familia se ofrece la más cercana', () => {
    const p = { cuerpos: { batch: '@echo off\necho hola\n', posix: 'echo hola\n' } };
    expect(cuerpoParaTipo(p, 'bat')).toMatchObject({ exacto: true, familia: 'batch' });
    expect(cuerpoParaTipo(p, 'cmd')).toMatchObject({ exacto: true, familia: 'batch' });
    expect(cuerpoParaTipo(p, 'command')).toMatchObject({ exacto: true, familia: 'posix' });
    expect(cuerpoParaTipo(p, 'ps1')).toMatchObject({
      exacto: false,
      familia: 'powershell',
      desde: 'batch',
    });
    expect(cuerpoParaTipo({ cuerpos: { powershell: 'x' } }, 'sh')).toMatchObject({
      exacto: false,
      desde: 'powershell',
    });
    expect(cuerpoParaTipo({ cuerpos: {} }, 'sh')).toBeNull();
  });

  it('el esqueleto de cada tipo es un script válido que la consola simula', () => {
    for (const tipo of ['bat', 'cmd', 'ps1', 'sh', 'command'] as const) {
      const t = esqueletoScript(tipo, 'Mi plantilla', "Hola, 100% & 'listo'");
      const r = simularScript(t, tipo);
      const salida = r.lineas.filter((l) => l.clase === 'salida').map((l) => l.texto);
      expect(salida, tipo).toHaveLength(1);
      expect(salida[0], tipo).toContain('Hola');
      expect(r.codigoSalida).toBe(0);
    }
    expect(esqueletoScript('sh', 'a\nb', 'x').startsWith('#!/bin/bash\n# a b\n')).toBe(true);
  });
});

describe('plantillas propias: el almacén', () => {
  it('crea, lista, edita un cuerpo por familia, renombra y borra con confirmación', async () => {
    const { p, ruta } = await almacen();
    expect(await p.listar()).toEqual([]);
    const a = await p.crear({
      nombre: 'Limpieza',
      descripcion: 'Borra temporales',
      familia: 'batch',
      contenido: '@echo off\necho limpio\n',
    });
    expect(a.ok).toBe(true);
    if (!a.ok) return;
    expect(a.plantilla.id).toMatch(/^[0-9a-f]{16}$/);
    expect(a.plantilla.cuerpos).toEqual({ batch: '@echo off\necho limpio\n' });
    expect(existsSync(ruta)).toBe(true);

    // Guardar otra familia no toca la que ya tenía.
    const b = await p.actualizar(a.plantilla.id, { familia: 'posix', contenido: 'echo limpio\n' });
    expect(b.ok && Object.keys(b.plantilla.cuerpos).sort()).toEqual(['batch', 'posix']);
    // Renombrar sin tocar los cuerpos.
    const c = await p.actualizar(a.plantilla.id, { nombre: 'Limpieza semanal' });
    expect(c.ok && c.plantilla.nombre).toBe('Limpieza semanal');
    expect(c.ok && c.plantilla.actualizada).toBeGreaterThan(a.plantilla.actualizada);

    // «Guardar como nueva» con el mismo nombre: no pisa, recibe (2).
    const d = await p.crear({
      nombre: 'Limpieza semanal',
      familia: 'powershell',
      contenido: 'Write-Host 1',
    });
    expect(d.ok && d.plantilla.nombre).toBe('Limpieza semanal (2)');
    expect((await p.listar()).map((x) => x.nombre)).toEqual([
      'Limpieza semanal',
      'Limpieza semanal (2)',
    ]);

    // Lo guardado sobrevive a otra instancia (se lee del disco).
    const otra = new PlantillasPropias({ ruta });
    expect((await otra.listar()).map((x) => x.nombre)).toHaveLength(2);

    expect(await p.borrar(a.plantilla.id, false)).toEqual({ ok: false, motivo: 'sinConfirmar' });
    expect(await p.borrar(a.plantilla.id, 'true')).toEqual({ ok: false, motivo: 'sinConfirmar' });
    expect(await p.borrar(a.plantilla.id, true)).toEqual({ ok: true });
    expect(await p.borrar(a.plantilla.id, true)).toEqual({ ok: false, motivo: 'noExiste' });
    expect(await p.listar()).toHaveLength(1);
  });

  it('rechaza nombres, familias y cuerpos que no sirven sin escribir nada', async () => {
    const { p, ruta } = await almacen();
    const bien = { nombre: 'x', familia: 'posix', contenido: 'echo' };
    expect(await p.crear({ ...bien, nombre: '' })).toEqual({ ok: false, motivo: 'nombre' });
    expect(await p.crear({ ...bien, descripcion: 'a\nb' })).toEqual({
      ok: false,
      motivo: 'descripcion',
    });
    expect(await p.crear({ ...bien, familia: 'exe' })).toEqual({ ok: false, motivo: 'familia' });
    expect(await p.crear({ ...bien, contenido: '   ' })).toEqual({
      ok: false,
      motivo: 'contenido',
    });
    expect(await p.crear({ ...bien, contenido: 'a\0b' })).toEqual({
      ok: false,
      motivo: 'contenido',
    });
    expect(await p.crear({ ...bien, contenido: 'x'.repeat(MAX_BYTES_SCRIPT + 1) })).toEqual({
      ok: false,
      motivo: 'contenido',
    });
    expect(await p.crear(null as unknown as object)).toEqual({ ok: false, motivo: 'nombre' });
    expect(await p.actualizar('../../x', { nombre: 'y' })).toEqual({
      ok: false,
      motivo: 'noExiste',
    });
    expect(await p.actualizar('0123456789abcdef', { nombre: 'y' })).toEqual({
      ok: false,
      motivo: 'noExiste',
    });
    expect(existsSync(ruta)).toBe(false);
  });

  it('no pasa del máximo de plantillas', async () => {
    const { p } = await almacen();
    for (let i = 0; i < LIMITES_PROPIAS.maximo; i++) {
      const r = await p.crear({ nombre: `p${i}`, familia: 'posix', contenido: 'echo' });
      expect(r.ok).toBe(true);
    }
    expect(await p.crear({ nombre: 'una más', familia: 'posix', contenido: 'echo' })).toEqual({
      ok: false,
      motivo: 'lleno',
    });
  });

  it('un archivo propio roto se aparta (no se pisa) y se empieza de cero', async () => {
    const { p, ruta, base } = await almacen();
    await fs.mkdir(path.dirname(ruta), { recursive: true });
    await fs.writeFile(ruta, '{ esto no es json');
    expect(await p.listar()).toEqual([]);
    const apartados = readdirSync(path.join(base, 'etc')).filter((f) => f.includes('.corrupto-'));
    expect(apartados).toHaveLength(1);
  });

  it('una entrada editada a mano que no cumple las reglas se deja fuera; las demás siguen', async () => {
    const { ruta } = await almacen();
    await fs.mkdir(path.dirname(ruta), { recursive: true });
    const buena = {
      id: '00112233445566aa',
      nombre: 'Buena',
      descripcion: '',
      cuerpos: { posix: 'echo' },
      creada: 1,
      actualizada: 1,
    };
    await fs.writeFile(
      ruta,
      JSON.stringify({
        version: 1,
        plantillas: [
          buena,
          { ...buena, id: 'no-hex', nombre: 'Mala' },
          { ...buena, id: '00112233445566bb', cuerpos: { exe: 'x' } },
        ],
      }),
    );
    const p = new PlantillasPropias({ ruta });
    expect((await p.listar()).map((x) => x.nombre)).toEqual(['Buena']);
  });
});

describe('plantillas propias: exportar e importar', () => {
  it('exporta todas o una, sin ids ni fechas, y se vuelven a importar con (2)', async () => {
    const { p } = await almacen();
    const a = await p.crear({
      nombre: 'Copia',
      descripcion: 'd',
      familia: 'batch',
      contenido: 'echo a',
    });
    await p.crear({ nombre: 'Informe', familia: 'posix', contenido: 'echo b' });
    if (!a.ok) throw new Error('crear');
    const todas = await p.exportar();
    expect(todas?.cantidad).toBe(2);
    expect(todas?.nombreArchivo).toBe('plantillas-scripts.json');
    const json = JSON.parse(todas!.texto) as Record<string, unknown>;
    expect(json).toMatchObject({ formato: FORMATO_EXPORTACION_PROPIAS, version: 1 });
    expect(todas!.texto).not.toContain(a.plantilla.id);
    expect(todas!.texto).not.toContain('creada');

    const una = await p.exportar([a.plantilla.id]);
    expect(una).toMatchObject({ cantidad: 1, nombreArchivo: 'plantilla-copia.json' });
    expect(await p.exportar(['ffffffffffffffff'])).toBeNull();

    const r = await p.importar(todas!.texto);
    expect(r).toMatchObject({ ok: true, importadas: 2, renombradas: 2 });
    expect((await p.listar()).map((x) => x.nombre)).toEqual([
      'Copia',
      'Copia (2)',
      'Informe',
      'Informe (2)',
    ]);
  });

  it('valida el archivo entero: o entra todo o no entra nada', async () => {
    const { p } = await almacen();
    const buena = { nombre: 'A', cuerpos: { posix: 'echo' } };
    const casos: [unknown, string][] = [
      ['no es json', 'json'],
      [JSON.stringify([]), 'formato'],
      [JSON.stringify({ formato: 'otro', version: 1, plantillas: [buena] }), 'formato'],
      [exportacion([buena], { version: 2 }), 'version'],
      [exportacion([buena], { version: '1' }), 'formato'],
      [exportacion([buena], { extra: true }), 'formato'],
      [exportacion([]), 'vacio'],
      [exportacion([buena, { nombre: '', cuerpos: { posix: 'x' } }]), 'formato'],
      [exportacion([{ nombre: 'B', cuerpos: {} }]), 'formato'],
      [exportacion([{ nombre: 'B', cuerpos: { exe: 'x' } }]), 'formato'],
      [exportacion([{ nombre: 'B', cuerpos: { posix: 'x' }, id: 'aaaaaaaaaaaaaaaa' }]), 'formato'],
      [
        exportacion([{ nombre: 'B', cuerpos: { posix: 'x'.repeat(MAX_BYTES_SCRIPT + 1) } }]),
        'formato',
      ],
      [exportacion([{ nombre: 'B', cuerpos: { posix: 'a\u0000' } }]), 'formato'],
      [exportacion(Array.from({ length: LIMITES_PROPIAS.maximo + 1 }, () => buena)), 'demasiadas'],
      ['x'.repeat(LIMITES_PROPIAS.bytesImportar + 1), 'grande'],
      [42, 'formato'],
    ];
    for (const [texto, motivo] of casos) {
      expect(await p.importar(texto), String(texto).slice(0, 60)).toEqual({ ok: false, motivo });
    }
    expect(await p.listar()).toEqual([]);
  });

  it('las claves que tocan el prototipo se rechazan y no contaminan nada', async () => {
    const { p } = await almacen();
    const veneno = `{"formato":"${FORMATO_EXPORTACION_PROPIAS}","version":1,"plantillas":[{"nombre":"A","cuerpos":{"posix":"echo","__proto__":{"contaminado":true}}}]}`;
    expect(await p.importar(veneno)).toEqual({ ok: false, motivo: 'formato' });
    const veneno2 = `{"__proto__":{"contaminado":true},"formato":"${FORMATO_EXPORTACION_PROPIAS}","version":1,"plantillas":[{"nombre":"A","cuerpos":{"posix":"echo"}}]}`;
    expect(await p.importar(veneno2)).toEqual({ ok: false, motivo: 'formato' });
    const veneno3 = exportacion([
      { nombre: 'A', cuerpos: { posix: 'x' }, constructor: { prototype: {} } },
    ]);
    expect(leerExportacionPropias(veneno3)).toEqual({ ok: false, motivo: 'formato' });
    expect(({} as Record<string, unknown>)['contaminado']).toBeUndefined();
    expect(await p.listar()).toEqual([]);
  });

  it('importar no pasa del máximo junto con las que ya hay', async () => {
    const { p } = await almacen();
    for (let i = 0; i < LIMITES_PROPIAS.maximo - 1; i++)
      await p.crear({ nombre: `p${i}`, familia: 'posix', contenido: 'echo' });
    const dos = exportacion([
      { nombre: 'x', cuerpos: { posix: 'echo' } },
      { nombre: 'y', cuerpos: { posix: 'echo' } },
    ]);
    expect(await p.importar(dos)).toEqual({ ok: false, motivo: 'lleno' });
    expect(await p.listar()).toHaveLength(LIMITES_PROPIAS.maximo - 1);
  });
});

describe('Crear scripts: adaptar con la IA', () => {
  function motor(respuesta: string, local = false) {
    const conversar = vi.fn<MotorPreparado['conversar']>(async () => ({ texto: respuesta }));
    const m: MotorPreparado = { nombre: 'Proveedor', modelo: 'modelo-x', local, conversar };
    return { m, conversar };
  }

  it('pide traducir el script original al tipo elegido, sin descripción', async () => {
    const s = new CrearScripts({ carpetaTrabajo: () => '', compilador: () => null });
    const { m, conversar } = motor('```powershell\nWrite-Host "hola"\n```\nListo.');
    const r = await s.generarConIa(
      {
        descripcion: '',
        sistema: 'windows',
        tipo: 'ps1',
        idioma: 'es',
        adaptar: { tipo: 'bat', contenido: '@echo off\necho hola\n' },
      },
      { preparar: async () => m },
    );
    expect(r).toMatchObject({ ok: true, contenido: 'Write-Host "hola"\n' });
    const pedido = conversar.mock.calls[0]![0][0]!.texto;
    expect(pedido).toContain('Rewrite this a Windows batch file (.bat)');
    expect(pedido).toContain('as a PowerShell script (.ps1)');
    expect(pedido).toContain('```bat\n@echo off\necho hola\n```');
  });

  it('a la nube no salen los secretos del script que se adapta', async () => {
    const s = new CrearScripts({ carpetaTrabajo: () => '', compilador: () => null });
    const clave = 'sk-ant-api03-' + 'B'.repeat(90);
    const nube = motor('```sh\necho x\n```');
    await s.generarConIa(
      {
        descripcion: '',
        sistema: 'linux',
        tipo: 'sh',
        adaptar: { tipo: 'ps1', contenido: `$k = "${clave}"` },
      },
      { preparar: async () => nube.m },
    );
    expect(nube.conversar.mock.calls[0]![0][0]!.texto).not.toContain(clave);
  });

  it('rechaza un original sin tipo válido, vacío o demasiado grande sin llamar a la IA', async () => {
    const s = new CrearScripts({ carpetaTrabajo: () => '', compilador: () => null });
    const preparar = vi.fn(async () => motor('```\nx\n```').m);
    const base = { descripcion: '', sistema: 'linux', tipo: 'sh' };
    expect(
      await s.generarConIa({ ...base, adaptar: { tipo: 'exe', contenido: 'x' } }, { preparar }),
    ).toEqual({
      ok: false,
      motivo: 'tipo',
    });
    expect(
      await s.generarConIa({ ...base, adaptar: { tipo: 'bat', contenido: ' ' } }, { preparar }),
    ).toEqual({
      ok: false,
      motivo: 'descripcion',
    });
    expect(
      await s.generarConIa(
        { ...base, adaptar: { tipo: 'bat', contenido: 'x'.repeat(MAX_ADAPTAR_IA + 1) } },
        { preparar },
      ),
    ).toEqual({ ok: false, motivo: 'descripcion' });
    expect(
      await s.generarConIa({ ...base, adaptar: 'x' as unknown as object }, { preparar }),
    ).toEqual({
      ok: false,
      motivo: 'descripcion',
    });
    expect(preparar).not.toHaveBeenCalled();
  });

  it('pedidoAdaptarIa usa otra valla si el script ya lleva ```', () => {
    const t = pedidoAdaptarIa('sh', 'ps1', 'echo "```"', 'mantener los comentarios');
    expect(t).toContain('~~~~sh\necho "```"\n~~~~');
    expect(t).toContain('Extra instructions from the person: mantener los comentarios');
  });

  it('propias necesita su ruta y la usa', async () => {
    const sin = new CrearScripts({ carpetaTrabajo: () => '', compilador: () => null });
    expect(() => sin.propias).toThrow();
    const base = await fs.mkdtemp(path.join(os.tmpdir(), 'wolfcore-propias-cs-'));
    temporales.push(base);
    const con = new CrearScripts({
      carpetaTrabajo: () => '',
      compilador: () => null,
      rutaPropias: () => path.join(base, 'p.json'),
    });
    expect(con.propias).toBe(con.propias);
    expect(await con.propias.listar()).toEqual([]);
  });
});
