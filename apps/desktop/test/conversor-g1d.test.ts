import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { CONVERSIONES } from '@pel/core';
import { registrarIpc, type IpcMainLike, type NucleoIpc } from '../src/main/ipc';
import { diccionarios } from '../src/renderer/i18n';
import {
  destinosDe,
  faltaMotor,
  formatoDeRuta,
  mover,
  sinExtension,
  tipoDeFormato,
} from '../src/renderer/utilidades/conversor';
import { RUTAS_IPC, type ConversionOfrecida } from '../src/shared/api';

const fuente = (...p: string[]): string =>
  readFileSync(path.join(__dirname, '..', 'src', 'renderer', ...p), 'utf8');

const todas = (libreOffice: boolean): ConversionOfrecida[] =>
  CONVERSIONES.map((c) => ({ ...c, disponible: c.motor === 'interno' || libreOffice }));

describe('Conversor (G1d): utilidades', () => {
  it('reconoce el formato por la extensión, también .jpeg y en mayúsculas', () => {
    expect(formatoDeRuta('C:\\a\\Informe.DOCX')).toBe('docx');
    expect(formatoDeRuta('/x/foto.jpeg')).toBe('jpg');
    expect(formatoDeRuta('a.tar.gz')).toBeNull();
    expect(formatoDeRuta('sin-extension')).toBeNull();
    expect(formatoDeRuta('a.exe')).toBeNull();
  });

  it('cada formato tiene su familia (icono) y todos los de la tabla están cubiertos', () => {
    const formatos = new Set(CONVERSIONES.flatMap((c) => [c.de, c.a]));
    for (const f of formatos) expect(tipoDeFormato(f), f).toBeTruthy();
    expect(tipoDeFormato('xlsx')).toBe('hoja');
    expect(tipoDeFormato('docx')).toBe('documento');
    expect(tipoDeFormato('pptx')).toBe('presentacion');
    expect(tipoDeFormato('pdf')).toBe('pdf');
    expect(tipoDeFormato('png')).toBe('imagen');
  });

  it('ofrece TODOS los destinos al elegir un archivo, aunque falte el motor, con los que lo necesitan al final', () => {
    const sin = destinosDe(todas(false), 'xlsx').map((c) => c.a);
    expect(sin.sort()).toEqual(['csv', 'html', 'ods', 'pdf']);
    const ordenados = destinosDe(
      CONVERSIONES.map((c) => ({ ...c, disponible: c.motor === 'interno' })),
      'xlsx',
    );
    expect(ordenados[0]!.a).toBe('csv');
    expect(ordenados.slice(1).every((c) => faltaMotor(c))).toBe(true);
    expect(destinosDe(todas(true), 'xlsx').every((c) => !faltaMotor(c))).toBe(true);
    expect(
      destinosDe(todas(false), 'docx')
        .map((c) => c.a)
        .sort(),
    ).toEqual(['html', 'md', 'odt', 'pdf', 'txt']);
    expect(
      destinosDe(todas(false), 'pdf')
        .map((c) => c.a)
        .sort(),
    ).toEqual(['docx', 'jpg', 'png', 'txt']);
  });

  it('sinExtension y mover', () => {
    expect(sinExtension('informe.final.docx')).toBe('informe.final');
    expect(sinExtension('sin')).toBe('sin');
    expect(mover(['a', 'b', 'c'], 0, 1)).toEqual(['b', 'a', 'c']);
    expect(mover(['a', 'b', 'c'], 0, -1)).toEqual(['a', 'b', 'c']);
    expect(mover(['a', 'b', 'c'], 2, 1)).toEqual(['a', 'b', 'c']);
    expect(mover(['a', 'b', 'c'], 2, -1)).toEqual(['a', 'c', 'b']);
  });
});

describe('Conversor (G1d): pantalla', () => {
  const vue = fuente('componentes', 'herramientas', 'Conversor.vue');

  it('muestra un icono por tipo, la cuadrícula de PDF y el motor opcional', () => {
    expect(vue).toContain('ICONOS[tipoDeFormato(de)]');
    for (const o of ['unir', 'dividir', 'comprimir', 'rotar']) expect(vue).toContain(`'${o}'`);
    expect(vue).toContain('data-testid="conv-motor-descargar"');
    expect(vue).toContain('conv-sin-motor');
    // Sin motor no se puede convertir lo que lo necesita.
    expect(vue).toContain(':disabled="!a || sinMotor"');
  });

  it('todo pasa por diálogos del sistema y por canales con guardia (sin Node en el renderer)', () => {
    expect(vue).toContain('api().sistema.elegirArchivo()');
    expect(vue).toContain('api().sistema.elegirArchivos()');
    expect(vue).toContain('api().sistema.guardarArchivo(');
    expect(vue).toContain('api().herramientas.operarPdf(');
    expect(vue).toContain('api().herramientas.libreOfficeInstalar()');
    expect(vue).not.toMatch(/from 'node:|require\(|process\./);
    // La ventana no manda direcciones, huellas ni confirmaciones «sin huella».
    expect(vue).not.toMatch(/confirmarSinHuella|https?:\/\//);
  });

  it('los textos nuevos existen en los 16 idiomas', () => {
    const claves = [
      'necesitaMotor',
      'aproximada',
      'variasPaginas',
      'avisoMotor',
      'cancelar',
      'pdfTitulo',
      'pdfAyuda',
      'unir',
      'unirAyuda',
      'dividir',
      'dividirAyuda',
      'comprimir',
      'comprimirAyuda',
      'rotar',
      'rotarAyuda',
      'agregarPdf',
      'subir',
      'bajar',
      'paginas',
      'paginasAyuda',
      'grados',
      'unirBoton',
      'dividirBoton',
      'rotarBoton',
      'motorTitulo',
      'motorSistema',
      'motorNinguno',
      'motorAyuda',
      'motorOficial',
      'motorDescargando',
      'motorQuitar',
      'motorListo',
      'motorQuitado',
      'cuadriculaGrados90',
      'cuadriculaGrados180',
      'cuadriculaGrados270',
    ];
    for (const [id, d] of Object.entries(diccionarios)) {
      const c = (d as unknown as { herramientas: { conversor: Record<string, unknown> } })
        .herramientas.conversor;
      if (!c.necesitaMotor) {
        expect(['vi', 'th', 'sv', 'cs', 'ro', 'el'], id).toContain(id);
        continue;
      }
      for (const k of claves) expect(c[k], `${id}.${k}`).toBeTruthy();
      expect((c.motorDescargar as (n: number) => string)(376), id).toContain('376');
      expect((c.motorPropio as (v: string) => string)('26.8.3.1'), id).toContain('26.8.3.1');
    }
    // La ayuda de lo que necesita motor es honesta: nombra qué hace WolfCore Dev solo y qué suma LibreOffice.
    expect(diccionarios.es.herramientas.conversor.motorAyuda).toMatch(/Sin el motor/);
    expect(diccionarios.es.herramientas.conversor.motorAyuda).toMatch(/Con LibreOffice/);
  });
});

function montar() {
  const canales = new Map<string, (e: unknown, ...a: unknown[]) => unknown>();
  const ipcMain: IpcMainLike = { handle: (c, fn) => void canales.set(c, fn) };
  const nucleo = {
    eventos: { on: () => () => undefined },
    operarPdf: vi.fn(async () => ({ destino: 'C:\\x.pdf', bytes: 1, formato: 'pdf' })),
    libreOfficeInstalar: vi.fn(async () => undefined),
    libreOfficeQuitar: vi.fn(async () => undefined),
    cancelarConversion: vi.fn(() => true),
  };
  const sistema = {
    elegirArchivo: vi.fn(),
    guardarArchivo: vi.fn(),
    elegirArchivos: vi.fn(),
  };
  registrarIpc(
    nucleo as unknown as NucleoIpc,
    ipcMain,
    { isDestroyed: () => false, webContents: { send: vi.fn() } },
    sistema as never,
  );
  const llamar = (canal: string, ...a: unknown[]) =>
    canales.get(`entorno:${canal}`)!({}, ...a) as Promise<{ ok: boolean }>;
  return { nucleo, sistema, llamar };
}

describe('Conversor (G1d): canales', () => {
  it('están en la lista cerrada y en el preload', () => {
    const preload = readFileSync(path.join(__dirname, '..', 'src', 'preload', 'index.ts'), 'utf8');
    for (const c of [
      'operarPdf',
      'libreOfficeInstalar',
      'libreOfficeQuitar',
      'cancelarConversion',
    ]) {
      expect(RUTAS_IPC).toContain(`herramientas.${c}`);
      expect(preload).toContain(`'herramientas.${c}'`);
    }
  });

  it('operarPdf: solo rutas de diálogos, operaciones de lista cerrada y grados 90, 180 o 270', async () => {
    const { nucleo, sistema, llamar } = montar();
    const a = 'C:\\docs\\a.pdf';
    const b = 'C:\\docs\\b.pdf';
    const salida = 'C:\\docs\\salida.pdf';
    // Sin haber elegido nada con los diálogos, nada pasa.
    expect(
      (await llamar('herramientas.operarPdf', { tipo: 'unir', origenes: [a, b], destino: salida }))
        .ok,
    ).toBe(false);
    sistema.elegirArchivos.mockResolvedValueOnce([a, b]);
    sistema.guardarArchivo.mockResolvedValueOnce(salida);
    await llamar('sistema.elegirArchivos');
    await llamar('sistema.guardarArchivo', 'x.pdf');
    expect(
      (await llamar('herramientas.operarPdf', { tipo: 'unir', origenes: [a, b], destino: salida }))
        .ok,
    ).toBe(true);
    expect(nucleo.operarPdf).toHaveBeenCalledWith({
      tipo: 'unir',
      origenes: [a, b],
      destino: salida,
    });
    nucleo.operarPdf.mockClear();
    for (const malo of [
      'x',
      { tipo: 'formatear', origenes: [a], destino: salida },
      { tipo: 'unir', origenes: [a, 'C:\\otro.pdf'], destino: salida },
      { tipo: 'unir', origenes: [], destino: salida },
      { tipo: 'unir', origenes: [a, b], destino: 'C:\\no-elegido.pdf' },
      { tipo: 'rotar', origen: a, grados: 45, paginas: '', destino: salida },
      { tipo: 'rotar', origen: a, grados: '90', paginas: '', destino: salida },
    ]) {
      expect((await llamar('herramientas.operarPdf', malo)).ok, JSON.stringify(malo)).toBe(false);
    }
    expect(nucleo.operarPdf).not.toHaveBeenCalled();
  });

  it('el motor no recibe argumentos aunque la ventana los mande (ni dirección ni huella)', async () => {
    const { nucleo, llamar } = montar();
    expect(
      (
        await llamar('herramientas.libreOfficeInstalar', {
          url: 'https://evil.test/x.msi',
          sha256: 'a',
        })
      ).ok,
    ).toBe(true);
    expect(nucleo.libreOfficeInstalar).toHaveBeenCalledWith();
    expect((await llamar('herramientas.libreOfficeQuitar', '../x')).ok).toBe(true);
    expect(nucleo.libreOfficeQuitar).toHaveBeenCalledWith();
    expect((await llamar('herramientas.cancelarConversion')).ok).toBe(true);
  });
});
