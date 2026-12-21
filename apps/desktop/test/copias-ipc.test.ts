import { mkdtempSync } from 'node:fs';
import { rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { AlmacenSecretos, type CifradoSeguro } from '../src/main/secretos';
import {
  contrasenaCopias,
  nombreCopiaIpc,
  opcionesHacerCopia,
  opcionesPrepararCopia,
  RutasElegidas,
  sitioCopia,
  validarCambiosCopias,
  validarClavesS3,
  validarDestinoProbar,
  validarRestaurarCopia,
} from '../src/main/validacion';
import {
  haceTiempo,
  problemaContrasena,
  textoDestino,
  tonoCopias,
} from '../src/renderer/utilidades/copias';

/**
 * Copias de seguridad (G3d) en la frontera del IPC: claves estrictas, carpetas solo de sus
 * diálogos, nombres exactos y secretos (claves de S3, contraseña) que van al almacén cifrado y
 * nunca vuelven. Todo con carpetas temporales y un cifrado del sistema FALSO.
 */
describe('validación del IPC de copias', () => {
  it('el destino carpeta solo vale si salió del diálogo o de las sugerencias de copias', () => {
    const e = new RutasElegidas();
    const d = { tipo: 'carpeta', servicio: 'onedrive', ruta: 'C:\\Users\\x\\OneDrive' };
    expect(() => validarCambiosCopias({ destino: d }, e)).toThrow(
      'Elija la carpeta desde el diálogo',
    );
    e.registrar('C:\\Users\\x\\OneDrive', 'respaldoNube');
    expect(() => validarCambiosCopias({ destino: d }, e)).toThrow(
      'Elija la carpeta desde el diálogo',
    );
    e.registrar('C:\\Users\\x\\OneDrive', 'copias');
    expect(validarCambiosCopias({ destino: d }, e)).toEqual({ destino: d });
    expect(() => validarCambiosCopias({ destino: { ...d, servicio: 'icloud' } }, e)).toThrow();
    expect(() => validarCambiosCopias({ destino: { ...d, extra: 1 } }, e)).toThrow();
  });

  it('S3 sin claves en la configuración, campos acotados y claves estrictas', () => {
    const e = new RutasElegidas();
    const s3 = {
      tipo: 's3',
      endpoint: 'https://s3.eu-west-1.amazonaws.com',
      region: 'eu-west-1',
      bucket: 'mis-copias',
      prefijo: 'wolfcore/',
      estiloRuta: true,
    };
    expect(validarCambiosCopias({ destino: s3 }, e)).toEqual({ destino: s3 });
    expect(() => validarCambiosCopias({ destino: { ...s3, secreta: 'x' } }, e)).toThrow();
    expect(() =>
      validarCambiosCopias({ destino: { ...s3, endpoint: 'x'.repeat(301) } }, e),
    ).toThrow();
    expect(validarDestinoProbar(s3, e)).toEqual(s3);
    expect(() => validarDestinoProbar(null, e)).toThrow();
  });

  it('programa, retención e incluir: tipos y rangos', () => {
    const e = new RutasElegidas();
    expect(
      validarCambiosCopias(
        { frecuencia: 'semanal', hora: '07:30', dia: 6, conservar: 100, cifrar: true },
        e,
      ),
    ).toEqual({ frecuencia: 'semanal', hora: '07:30', dia: 6, conservar: 100, cifrar: true });
    for (const malo of [
      { frecuencia: 'cada hora' },
      { hora: '24:00' },
      { hora: '7:30' },
      { dia: 7 },
      { conservar: 0 },
      { conservar: 101 },
      { conservar: 2.5 },
      { cifrar: 'si' },
      { incluir: { proyectos: true, node_modules: true } },
      { contrasena: 'una contraseña larga' },
      'x',
    ]) {
      expect(() => validarCambiosCopias(malo, e), JSON.stringify(malo)).toThrow();
    }
    expect(validarCambiosCopias({ incluir: { git: true } }, e)).toEqual({ incluir: { git: true } });
  });

  it('claves de S3, contraseña y nombres: el error nunca repite el valor', () => {
    expect(validarClavesS3({ clave: 'AKIAEJEMPLO', secreta: 'secreta-de-ejemplo' })).toEqual({
      clave: 'AKIAEJEMPLO',
      secreta: 'secreta-de-ejemplo',
    });
    expect(() => validarClavesS3({})).toThrow();
    expect(() => validarClavesS3({ clave: 'x', otra: 'y' })).toThrow();
    try {
      validarClavesS3({ secreta: `secreta\nmala` });
    } catch (e) {
      expect(String((e as Error).message)).not.toContain('secreta\nmala');
    }
    expect(contrasenaCopias('una contraseña larga')).toBe('una contraseña larga');
    expect(() => contrasenaCopias('x'.repeat(1025))).toThrow();
    expect(opcionesHacerCopia(undefined)).toEqual({});
    expect(opcionesHacerCopia({ contrasena: 'una contraseña larga' })).toEqual({
      contrasena: 'una contraseña larga',
    });
    expect(() => opcionesHacerCopia({ contrasena: 'x', ruta: 'C:\\' })).toThrow();
    expect(nombreCopiaIpc('wolfcore-copia-20261201-100000-abcdef12-completa.zip')).toBeTruthy();
    expect(nombreCopiaIpc('wolfcore-copia-20261201-100000-abcdef12-base-2.wolfcopia')).toBeTruthy();
    for (const malo of [
      'C:\\x\\wolfcore-copia-20261201-100000-abcdef12-completa.zip',
      '../wolfcore-copia-20261201-100000-abcdef12-completa.zip',
      'wolfcore-copia-20261201-100000-abcdef12-completa.zip.parcial',
      'prefijo/wolfcore-copia-20261201-100000-abcdef12-completa.zip',
      42,
    ]) {
      expect(() => nombreCopiaIpc(malo)).toThrow();
    }
    expect(sitioCopia('tienda-test')).toBe('tienda-test');
    expect(() => sitioCopia('../otro')).toThrow();
  });

  it('abrir la copia: solo aceptarSinCifrar y booleano (revisión M2)', () => {
    expect(opcionesPrepararCopia(undefined)).toEqual({});
    expect(opcionesPrepararCopia({ aceptarSinCifrar: true })).toEqual({ aceptarSinCifrar: true });
    expect(() => opcionesPrepararCopia({ aceptarSinCifrar: 'true' })).toThrow();
    expect(() => opcionesPrepararCopia({ aceptarSinCifrar: true, otra: 1 })).toThrow();
  });

  it('restaurar: carpeta del diálogo de restaurar, listas acotadas y confirmado tal cual', () => {
    const e = new RutasElegidas();
    const o = {
      id: '0123456789abcdef',
      carpeta: 'C:\\Restaurado',
      proyectos: ['tienda'],
      bases: [{ instancia: 'mysql@8.4', base: 'tienda' }],
      config: false,
      confirmado: true,
    };
    expect(() => validarRestaurarCopia(o, e)).toThrow('Elija la carpeta desde el diálogo');
    e.registrar('C:\\Restaurado', 'copias');
    expect(() => validarRestaurarCopia(o, e)).toThrow('Elija la carpeta desde el diálogo');
    e.registrar('C:\\Restaurado', 'restaurarCopia');
    expect(validarRestaurarCopia(o, e)).toEqual(o);
    expect(validarRestaurarCopia({ ...o, carpeta: null, confirmado: 'true' }, e).confirmado).toBe(
      'true',
    );
    expect(() => validarRestaurarCopia({ ...o, id: 'zz' }, e)).toThrow();
    expect(() => validarRestaurarCopia({ ...o, proyectos: ['../x'] }, e)).toThrow();
    expect(() =>
      validarRestaurarCopia({ ...o, bases: [{ instancia: 'x', base: 'y', z: 1 }] }, e),
    ).toThrow();
    expect(() => validarRestaurarCopia({ ...o, sobrescribir: true }, e)).toThrow();
  });
});

describe('secretos de las copias en el almacén', () => {
  let dir: string | null = null;
  afterEach(async () => {
    if (dir) await rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
    dir = null;
  });
  const falso: CifradoSeguro = {
    isEncryptionAvailable: () => true,
    encryptString: (t) => Buffer.from(`cifrado:${Buffer.from(t).toString('base64')}`),
    decryptString: (b) => Buffer.from(b.toString().slice('cifrado:'.length), 'base64').toString(),
  };

  it('cada id va a su archivo cifrado; la contraseña no se recorta y exige 10 caracteres', async () => {
    dir = mkdtempSync(path.join(os.tmpdir(), 'pel-secretos-copias-'));
    const s = new AlmacenSecretos(dir, null, falso);
    await s.guardar('copias:s3-clave', 'AKIAEJEMPLO1');
    await s.guardar('copias:s3-secreta', 'secreta/de+ejemplo');
    await s.guardar('copias:contrasena', ' una contraseña con espacios ');
    expect(await s.leer('copias:contrasena')).toBe(' una contraseña con espacios ');
    expect(s.hay('copias:s3-clave')).toBe(true);
    await expect(s.guardar('copias:contrasena', 'corta')).rejects.toThrow();
    await expect(s.guardar('copias:contrasena', 'una\nlinea larga')).rejects.toThrow();
    await expect(s.guardar('copias:otra' as 'copias:contrasena', 'x')).rejects.toThrow();
    await s.borrar('copias:s3-clave');
    expect(s.hay('copias:s3-clave')).toBe(false);
  });
});

describe('utilidades de la interfaz de copias', () => {
  const base = {
    config: {
      destino: { tipo: 'carpeta' as const, servicio: 'dropbox' as const, ruta: 'D:\\Dropbox' },
      incluir: { proyectos: true, git: false, bases: true, config: true },
      frecuencia: 'diaria' as const,
      hora: '13:00',
      dia: 1,
      conservar: 7,
      cifrar: false,
    },
    s3: { claveGuardada: false, secretaGuardada: false },
    nube: { servicio: null },
    contrasenaRecordada: false,
    secretosDisponibles: true,
    enCurso: false,
    ultima: null,
    ultimaCorrecta: null,
    proxima: null,
  };

  it('tono, destino, tiempo relativo y contraseña', () => {
    expect(tonoCopias(null)).toBe('sin');
    expect(tonoCopias(base)).toBe('nunca');
    expect(tonoCopias({ ...base, enCurso: true })).toBe('curso');
    const ultima = {
      fecha: new Date(Date.now() - 2 * 3600_000).toISOString(),
      ok: false,
      origen: 'programada' as const,
      alcance: 'completa' as const,
      nombre: null,
      bytes: null,
      codigo: 'copias.s3_red',
      faltantes: [] as { motivo: 'instancia_apagada'; instancia: string }[],
    };
    expect(tonoCopias({ ...base, ultima })).toBe('error');
    expect(tonoCopias({ ...base, ultima: { ...ultima, ok: true } })).toBe('ok');
    // N10: una copia a la que le faltó algo nunca se muestra como correcta.
    expect(
      tonoCopias({
        ...base,
        ultima: {
          ...ultima,
          ok: true,
          faltantes: [{ motivo: 'instancia_apagada', instancia: 'mysql@8.4' }],
        },
      }),
    ).toBe('incompleta');
    expect(textoDestino(base.config.destino, { dropbox: 'Dropbox' })).toBe('Dropbox · D:\\Dropbox');
    expect(
      textoDestino(
        {
          tipo: 's3',
          endpoint: 'https://s3.example.com',
          region: 'x',
          bucket: 'b1',
          prefijo: 'wc/',
          estiloRuta: true,
        },
        { s3: 'S3' },
      ),
    ).toBe('S3 · b1/wc · s3.example.com');
    expect(haceTiempo(ultima.fecha, 'es')).toBe('hace 2 horas');
    expect(haceTiempo(ultima.fecha, 'en')).toBe('2 hours ago');
    expect(problemaContrasena('corta', 'corta')).toBe('corta');
    expect(problemaContrasena('una contraseña larga', 'otra')).toBe('distinta');
    expect(problemaContrasena('una contraseña larga', 'una contraseña larga')).toBeNull();
  });
});
