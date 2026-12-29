import { describe, expect, it } from 'vitest';
import {
  BIN_DESHABILITAR,
  BIN_HABILITAR,
  CLAVE_ESTADO_INICIO,
  construirEntradasInicio,
  esBinarioInicioValido,
  estaHabilitadoBin,
  idInicio,
  interpretarListadoInicio,
  nombreInicioValido,
  opInicioValida,
  type CrudoInicio,
} from '../src/plataforma/inicioWin';

describe('inicioWin — binario de StartupApproved', () => {
  it('acepta exactamente 12 bytes con primer byte 02/03/06/07', () => {
    expect(esBinarioInicioValido(BIN_HABILITAR)).toBe(true);
    expect(esBinarioInicioValido(BIN_DESHABILITAR)).toBe(true);
    expect(esBinarioInicioValido('06' + '00'.repeat(11))).toBe(true);
    expect(esBinarioInicioValido('07' + 'a1'.repeat(11))).toBe(true); // 03/07 pueden traer FILETIME
  });

  it('rechaza longitud distinta de 12 bytes, primer byte raro o no-hex', () => {
    expect(esBinarioInicioValido('05' + '00'.repeat(11))).toBe(false); // primer byte 05
    expect(esBinarioInicioValido('02' + '00'.repeat(12))).toBe(false); // 13 bytes
    expect(esBinarioInicioValido('02' + '00'.repeat(10))).toBe(false); // 11 bytes
    expect(esBinarioInicioValido('zz' + '00'.repeat(11))).toBe(false); // no hex
    expect(esBinarioInicioValido(undefined)).toBe(false);
    expect(esBinarioInicioValido(12)).toBe(false);
  });

  it('habilitado = primer byte par (02/06), deshabilitado = impar (03/07)', () => {
    expect(estaHabilitadoBin(BIN_HABILITAR)).toBe(true);
    expect(estaHabilitadoBin('06' + '00'.repeat(11))).toBe(true);
    expect(estaHabilitadoBin(BIN_DESHABILITAR)).toBe(false);
    expect(estaHabilitadoBin('07' + '00'.repeat(11))).toBe(false);
  });
});

describe('inicioWin — nombre de entrada', () => {
  it('acepta 1..260 sin caracteres de control', () => {
    expect(nombreInicioValido('OneDrive')).toBe(true);
    expect(nombreInicioValido('a'.repeat(260))).toBe(true);
  });
  it('rechaza vacío, >260 o con caracteres de control', () => {
    expect(nombreInicioValido('')).toBe(false);
    expect(nombreInicioValido('a'.repeat(261))).toBe(false);
    expect(nombreInicioValido('mal\u0000nombre')).toBe(false);
    expect(nombreInicioValido('tab\tnombre')).toBe(false);
    expect(nombreInicioValido(42)).toBe(false);
  });
});

describe('inicioWin — construirEntradasInicio', () => {
  const crudos = (): CrudoInicio[] => [
    {
      ubicacion: 'hkcu-run',
      comandos: [
        { nombre: 'OneDrive', comando: 'C:\\...\\OneDrive.exe /background' },
        { nombre: 'Discord', comando: 'C:\\...\\Update.exe --processStart Discord.exe' },
        { nombre: 'SecurityHealth', comando: 'C:\\Windows\\...\\SecurityHealthSystray.exe' },
        { nombre: 'RtkAudUService', comando: 'C:\\...\\RtkAudUService64.exe' },
        { nombre: 'mal\u0001nombre', comando: 'x.exe' }, // nombre inválido → descartado
      ],
      estado: [
        { nombre: 'Discord', hex: BIN_DESHABILITAR }, // deshabilitado
        { nombre: 'OneDrive', hex: BIN_HABILITAR }, // habilitado explícito
        // SecurityHealth y RtkAudUService sin estado → habilitados (ausente)
      ],
    },
  ];

  it('resuelve habilitado/deshabilitado (ausente = habilitado) y marca seguridad/OEM', () => {
    const e = construirEntradasInicio(crudos());
    const porNombre = new Map(e.map((x) => [x.nombre, x]));
    expect(e).toHaveLength(4); // el nombre inválido se descarta
    expect(porNombre.get('OneDrive')).toMatchObject({
      habilitado: true,
      critico: false,
      aviso: null,
    });
    expect(porNombre.get('Discord')!.habilitado).toBe(false);
    expect(porNombre.get('SecurityHealth')).toMatchObject({ critico: true, aviso: 'seguridad' });
    expect(porNombre.get('RtkAudUService')).toMatchObject({ critico: false, aviso: 'oem' });
  });

  it('el id es estable y coincide con idInicio', () => {
    const e = construirEntradasInicio(crudos());
    expect(e[0]!.id).toBe(idInicio('hkcu-run', 'OneDrive'));
  });

  it('necesitaAdmin se propaga', () => {
    const e = construirEntradasInicio(crudos(), true);
    expect(e.every((x) => x.necesitaAdmin)).toBe(true);
  });
});

describe('inicioWin — opInicioValida (backstop del escritor)', () => {
  it('acepta FIJAR habilitar/deshabilitar y restaurar binarios válidos', () => {
    expect(
      opInicioValida({ ubicacion: 'hkcu-run', nombre: 'A', accion: 'fijar', hex: BIN_HABILITAR }),
    ).toBe(true);
    expect(
      opInicioValida({
        ubicacion: 'hkcu-run',
        nombre: 'A',
        accion: 'fijar',
        hex: BIN_DESHABILITAR,
      }),
    ).toBe(true);
    expect(
      opInicioValida({
        ubicacion: 'hkcu-carpeta',
        nombre: 'A',
        accion: 'fijar',
        hex: '07' + 'ab'.repeat(11),
      }),
    ).toBe(true);
  });

  it('acepta BORRAR (solo dentro de StartupApproved) sin hex', () => {
    expect(opInicioValida({ ubicacion: 'hkcu-run', nombre: 'A', accion: 'borrar' })).toBe(true);
    expect(
      opInicioValida({ ubicacion: 'hkcu-run', nombre: 'A', accion: 'borrar', hex: BIN_HABILITAR }),
    ).toBe(false);
  });

  it('rechaza ubicación desconocida, nombre inválido y binario arbitrario', () => {
    expect(
      opInicioValida({
        ubicacion: 'hklm-run' as never,
        nombre: 'A',
        accion: 'fijar',
        hex: BIN_HABILITAR,
      }),
    ).toBe(false);
    expect(
      opInicioValida({
        ubicacion: 'hkcu-run',
        nombre: 'mal\u0000',
        accion: 'fijar',
        hex: BIN_HABILITAR,
      }),
    ).toBe(false);
    expect(
      opInicioValida({
        ubicacion: 'hkcu-run',
        nombre: 'A',
        accion: 'fijar',
        hex: '05' + '00'.repeat(11),
      }),
    ).toBe(false);
    expect(
      opInicioValida({
        ubicacion: 'hkcu-run',
        nombre: 'A',
        accion: 'fijar',
        hex: '02' + '00'.repeat(12),
      }),
    ).toBe(false); // 13 bytes
  });

  it('una clave del prototipo como ubicación (toString, __proto__) se rechaza', () => {
    expect(
      opInicioValida({
        ubicacion: 'toString' as never,
        nombre: 'A',
        accion: 'fijar',
        hex: BIN_HABILITAR,
      }),
    ).toBe(false);
    expect(opInicioValida({ ubicacion: '__proto__' as never, nombre: 'A', accion: 'borrar' })).toBe(
      false,
    );
    expect(
      opInicioValida({ ubicacion: 'constructor' as never, nombre: 'A', accion: 'borrar' }),
    ).toBe(false);
  });

  it('las claves de estado son exactamente las de StartupApproved', () => {
    expect(CLAVE_ESTADO_INICIO['hkcu-run']).toMatch(/\\StartupApproved\\Run$/);
    expect(CLAVE_ESTADO_INICIO['hkcu-carpeta']).toMatch(/\\StartupApproved\\StartupFolder$/);
  });
});

describe('inicioWin — interpretarListadoInicio', () => {
  it('combina comandos y estado por ubicación, descartando binarios inválidos', () => {
    const json = JSON.stringify({
      'hkcu-run': {
        comandos: { OneDrive: 'C:\\OneDrive.exe', Discord: 'C:\\Update.exe' },
        estado: { Discord: BIN_DESHABILITAR, OneDrive: '05' + '00'.repeat(11) }, // 05 = inválido, se cae
      },
      'hkcu-carpeta': { comandos: { 'Foo.lnk': 'C:\\Foo.lnk' }, estado: {} },
    });
    const crudos = interpretarListadoInicio(json);
    const run = crudos.find((c) => c.ubicacion === 'hkcu-run')!;
    expect(run.comandos).toHaveLength(2);
    expect(run.estado).toEqual([{ nombre: 'Discord', hex: BIN_DESHABILITAR }]); // OneDrive inválido fuera
    expect(crudos.find((c) => c.ubicacion === 'hkcu-carpeta')!.comandos).toEqual([
      { nombre: 'Foo.lnk', comando: 'C:\\Foo.lnk' },
    ]);
  });

  it('JSON inválido → []', () => {
    expect(interpretarListadoInicio('no es json')).toEqual([]);
  });
});
