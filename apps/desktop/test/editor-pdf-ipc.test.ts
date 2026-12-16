import { ErrorWolf } from '@pel/core';
import { describe, expect, it, vi } from 'vitest';
import { registrarIpc, type IpcMainLike, type NucleoIpc, type VentanaLike } from '../src/main/ipc';

/** Canales del Editor de PDF y del «Guardar como» del editor de código (P7): argumentos validados. */
type Manejador = (evento: unknown, ...args: unknown[]) => unknown;

function preparar() {
  const canales = new Map<string, Manejador>();
  const ipcMain: IpcMainLike = { handle: (c, fn) => void canales.set(c, fn as Manejador) };
  const nucleo = {
    eventos: { on: () => () => undefined },
    abrirPdfEditor: vi.fn(async () => ({ ruta: 'C:\\a.pdf' })),
    leerPdfParaInsertar: vi.fn(async () => ({})),
    guardarPdfEditor: vi.fn(async (): Promise<unknown> => ({
      ruta: 'C:\\n.pdf',
      bytes: 9,
      copia: null,
    })),
    guardarFirmaPdf: vi.fn(async () => ({ id: 'f' })),
    guardarArchivoComoEditor: vi.fn(async () => ({ ruta: 'C:\\x.txt', nombre: 'x.txt' })),
  } as unknown as NucleoIpc;
  const ventana: VentanaLike = { isDestroyed: () => false, webContents: { send: () => undefined } };
  const sistema = {
    elegirCarpeta: vi.fn(async () => null),
    elegirArchivo: vi.fn(async () => 'C:\\docs\\a.pdf'),
    abrirUrl: vi.fn(),
    abrirGrabadora: vi.fn(),
    abrirCarpeta: vi.fn(),
    copiar: vi.fn(),
    version: vi.fn(async () => '1'),
    guardarArchivo: vi.fn(async () => 'C:\\docs\\nuevo.pdf'),
    elegirArchivos: vi.fn(async () => []),
  };
  registrarIpc(nucleo, ipcMain, ventana, sistema, undefined, undefined, {
    alCambiarEditorSinGuardar: () => undefined,
  });
  const llamar = (c: string, ...a: unknown[]) =>
    canales.get(`entorno:${c}`)!({}, ...a) as Promise<{ ok: boolean; valor?: unknown }>;
  return { llamar, nucleo };
}

const PDF = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31]);
const HUELLA = { tamano: 6, mtimeMs: 1_765_000_000_000.5, hash: 'a'.repeat(64) };

describe('Editor de PDF: canales', () => {
  it('abrir solo acepta una ruta elegida en el diálogo', async () => {
    const t = preparar();
    expect((await t.llamar('editorPdf.abrir', 'C:\\docs\\a.pdf')).ok).toBe(false);
    expect((await t.llamar('editorPdf.elegir')).ok).toBe(true);
    expect((await t.llamar('editorPdf.abrir', 'C:\\docs\\a.pdf')).ok).toBe(true);
    expect((await t.llamar('editorPdf.abrir', 'C:\\docs\\otra.pdf')).ok).toBe(false);
  });

  it('guardar exige un destino del diálogo de guardar y bytes acotados', async () => {
    const t = preparar();
    expect((await t.llamar('editorPdf.guardar', 'C:\\docs\\nuevo.pdf', PDF)).ok).toBe(false);
    await t.llamar('editorPdf.elegirGuardar', 'nuevo.pdf');
    expect((await t.llamar('editorPdf.guardar', 'C:\\docs\\nuevo.pdf', 'texto')).ok).toBe(false);
    expect((await t.llamar('editorPdf.guardar', 'C:\\docs\\nuevo.pdf', new Uint8Array(0))).ok).toBe(
      false,
    );
    expect(
      (await t.llamar('editorPdf.guardar', 'C:\\docs\\nuevo.pdf', PDF, { raro: true })).ok,
    ).toBe(false);
    expect((await t.llamar('editorPdf.guardar', 'C:\\docs\\nuevo.pdf', PDF)).ok).toBe(true);
    expect(t.nucleo.guardarPdfEditor).toHaveBeenCalledOnce();
  });

  it('reemplazar usa la ruta abierta y solo confirma con true exacto', async () => {
    const t = preparar();
    const o = { huella: HUELLA };
    expect((await t.llamar('editorPdf.reemplazar', 'C:\\docs\\a.pdf', PDF, true, o)).ok).toBe(
      false,
    );
    await t.llamar('editorPdf.elegir');
    await t.llamar('editorPdf.reemplazar', 'C:\\docs\\a.pdf', PDF, 'si', o);
    expect(t.nucleo.guardarPdfEditor).toHaveBeenCalledWith('C:\\docs\\a.pdf', PDF, {
      confirmadoSobrescribir: false,
      huella: HUELLA,
    });
    await t.llamar('editorPdf.reemplazar', 'C:\\docs\\a.pdf', PDF, true, o);
    expect(t.nucleo.guardarPdfEditor).toHaveBeenLastCalledWith('C:\\docs\\a.pdf', PDF, {
      confirmadoSobrescribir: true,
      huella: HUELLA,
    });
  });

  it('reemplazar exige la huella del documento abierto, y «aunque haya cambiado» solo con true exacto', async () => {
    const t = preparar();
    await t.llamar('editorPdf.elegir');
    const con = (o?: unknown) => t.llamar('editorPdf.reemplazar', 'C:\\docs\\a.pdf', PDF, true, o);
    for (const mala of [
      undefined,
      null,
      {},
      { huella: null },
      { huella: { ...HUELLA, hash: 'x' } },
      { huella: { ...HUELLA, tamano: -1 } },
      { huella: { ...HUELLA, mtimeMs: '1' } },
      { huella: { ...HUELLA, extra: 1 } },
      { huella: HUELLA, otra: true },
    ]) {
      expect((await con(mala)).ok, JSON.stringify(mala)).toBe(false);
    }
    expect(t.nucleo.guardarPdfEditor).not.toHaveBeenCalled();
    await con({ huella: HUELLA, sobrescribirCambiado: 'si' });
    expect(t.nucleo.guardarPdfEditor).toHaveBeenLastCalledWith('C:\\docs\\a.pdf', PDF, {
      confirmadoSobrescribir: true,
      huella: HUELLA,
      sobrescribirCambiado: false,
    });
    await con({ huella: HUELLA, sobrescribirCambiado: true });
    expect(t.nucleo.guardarPdfEditor).toHaveBeenLastCalledWith('C:\\docs\\a.pdf', PDF, {
      confirmadoSobrescribir: true,
      huella: HUELLA,
      sobrescribirCambiado: true,
    });
  });

  it('si el archivo cambió por fuera, reemplazar responde «cambiado» (no un error) y lo demás sí falla', async () => {
    const t = preparar();
    await t.llamar('editorPdf.elegir');
    const con = () =>
      t.llamar('editorPdf.reemplazar', 'C:\\docs\\a.pdf', PDF, true, { huella: HUELLA });
    expect(await con()).toMatchObject({ ok: true, valor: { estado: 'guardado', bytes: 9 } });
    vi.mocked(t.nucleo.guardarPdfEditor).mockRejectedValueOnce(
      new ErrorWolf('pdfeditor.archivo_cambiado', 'x'),
    );
    expect(await con()).toEqual({ ok: true, valor: { estado: 'cambiado' } });
    vi.mocked(t.nucleo.guardarPdfEditor).mockRejectedValueOnce(
      new ErrorWolf('pdfeditor.escritura_fallo', 'x', { codigo: 'EPERM' }),
    );
    expect((await con()).ok).toBe(false);
  });

  it('las firmas se acotan en nombre y tamaño', async () => {
    const t = preparar();
    expect((await t.llamar('editorPdf.guardarFirma', '', 'AAAAAAAAAAAAAAAAAAAA')).ok).toBe(false);
    expect((await t.llamar('editorPdf.guardarFirma', 'x'.repeat(61), 'A'.repeat(40))).ok).toBe(
      false,
    );
    expect((await t.llamar('editorPdf.guardarFirma', 'Mi firma', 'A'.repeat(40))).ok).toBe(true);
  });
});

describe('Editor de código: guardar como', () => {
  it('exige un destino del diálogo y valida eol y contenido', async () => {
    const t = preparar();
    const o = { contenido: 'a', eol: 'lf', bom: false, confirmado: true };
    expect((await t.llamar('editorCodigo.guardarComo', 'C:\\docs\\nuevo.pdf', o)).ok).toBe(false);
    await t.llamar('editorCodigo.elegirGuardar', 'x.txt', 'txt');
    expect(
      (await t.llamar('editorCodigo.guardarComo', 'C:\\docs\\nuevo.pdf', { ...o, eol: 'mixto' }))
        .ok,
    ).toBe(false);
    expect(
      (await t.llamar('editorCodigo.guardarComo', 'C:\\docs\\nuevo.pdf', { ...o, extra: 1 })).ok,
    ).toBe(false);
    expect(
      (
        await t.llamar('editorCodigo.guardarComo', 'C:\\docs\\nuevo.pdf', {
          ...o,
          codificacion: 'latin9',
        })
      ).ok,
    ).toBe(false);
    const r = await t.llamar('editorCodigo.guardarComo', 'C:\\docs\\nuevo.pdf', o);
    expect(r.ok).toBe(true);
    expect(r.valor).toMatchObject({ estado: 'guardado' });
  });

  it('soltado rechaza rutas que no son absolutas y locales', async () => {
    const t = preparar();
    expect((await t.llamar('editorCodigo.soltado', 'relativa.txt')).ok).toBe(false);
    expect((await t.llamar('editorCodigo.soltado', '\\\\srv\\r\\a.txt')).ok).toBe(false);
  });
});
