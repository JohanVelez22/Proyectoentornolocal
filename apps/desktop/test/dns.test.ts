import { describe, expect, it } from 'vitest';
import type { ResultadoDns } from '../src/shared/api';
import { limpiarDominio, nivelDmarc, nivelSpf, textoZona } from '../src/renderer/utilidades/dns';

describe('DNS (ventana): limpiar lo que se pega', () => {
  it.each([
    ['example.com', 'example.com'],
    ['  Example.COM.  ', 'example.com'],
    ['https://www.example.com/ruta?x=1#y', 'www.example.com'],
    ['http://example.com:8080/', 'example.com'],
    ['example.com/contacto', 'example.com'],
    ['persona@example.com', 'example.com'],
    ['', ''],
  ])('%j → %j', (entrada, salida) => {
    expect(limpiarDominio(entrada)).toBe(salida);
  });

  it('no arregla lo que no entiende: lo valida el proceso principal', () => {
    expect(limpiarDominio('example.com; calc')).toBe('example.com; calc');
    expect(limpiarDominio('http://[mal')).toBe('http://[mal');
  });
});

describe('DNS (ventana): nivel de cada revisión', () => {
  it('SPF', () => {
    expect(nivelSpf('estricto')).toBe('bien');
    expect(nivelSpf('suave')).toBe('bien');
    expect(nivelSpf('neutral')).toBe('aviso');
    expect(nivelSpf('falta')).toBe('aviso');
    expect(nivelSpf('abierto')).toBe('mal');
    expect(nivelSpf('varios')).toBe('mal');
    expect(nivelSpf('desconocido')).toBe('info');
  });
  it('DMARC', () => {
    expect(nivelDmarc('rechaza')).toBe('bien');
    expect(nivelDmarc('cuarentena')).toBe('bien');
    expect(nivelDmarc('vigila')).toBe('aviso');
    expect(nivelDmarc('falta')).toBe('aviso');
    expect(nivelDmarc('invalido')).toBe('mal');
    expect(nivelDmarc('desconocido')).toBe('info');
  });
});

describe('DNS (ventana): texto para copiar', () => {
  it('una línea por registro, con la prioridad del MX y los TXT entre comillas', () => {
    const r: Extract<ResultadoDns, { ok: true }> = {
      ok: true,
      dominio: 'example.com',
      servidores: ['192.0.2.53'],
      existe: true,
      tipos: [
        { tipo: 'A', estado: 'ok', registros: [{ valor: '192.0.2.1', ttl: 300 }] },
        { tipo: 'AAAA', estado: 'vacio', registros: [] },
        { tipo: 'CNAME', estado: 'vacio', registros: [] },
        { tipo: 'MX', estado: 'ok', registros: [{ valor: 'mx.example.com', prioridad: 10 }] },
        { tipo: 'TXT', estado: 'ok', registros: [{ valor: 'v=spf1 -all' }, { valor: 'a "b"' }] },
        { tipo: 'NS', estado: 'error', registros: [] },
      ],
      spf: { estado: 'estricto', registro: 'v=spf1 -all' },
      dmarc: { estado: 'rechaza', registro: 'v=DMARC1; p=reject', informes: false },
    };
    expect(textoZona(r).split('\n')).toEqual([
      'example.com. A 192.0.2.1',
      'example.com. MX 10 mx.example.com',
      'example.com. TXT "v=spf1 -all"',
      'example.com. TXT "a \\"b\\""',
      '_dmarc.example.com. TXT "v=DMARC1; p=reject"',
    ]);
  });
});
