import { describe, expect, it } from 'vitest';
import {
  anonimizar,
  resumenAnonimo,
  textoReporte,
  textoResumen,
  type DatosPrivados,
  type ResumenTecnico,
  type RotulosResumen,
} from '../src/reporte/resumen';

/** Datos TRAMPA inventados: si alguno aparece en la salida, el reporte filtraría algo privado. */
const PRIVADOS: DatosPrivados = {
  usuario: 'trampa.usuaria',
  equipo: 'PC-TRAMPA-77',
  carpetas: ['C:\\Users\\trampa.usuaria', 'D:\\DatosSecretosWolf'],
  proyectos: [
    {
      id: 'tienda-clandestina',
      nombre: 'Tienda Clandestina',
      dominio: 'tienda-clandestina.test',
      alias: ['pagos.clientesecreto.dev'],
      carpeta: 'E:\\Trabajo\\ClienteSecreto\\tienda-clandestina',
    },
    {
      id: 'ñandú-2',
      nombre: 'Ñandú 2',
      dominio: 'nandu.interno.cliente.com',
      carpeta: '/srv/clientes/ñandú-2',
    },
  ],
};

const TRAMPAS = [
  'trampa.usuaria',
  'trampa',
  'PC-TRAMPA-77',
  'DatosSecretosWolf',
  'ClienteSecreto',
  'clientesecreto',
  'tienda-clandestina',
  'Tienda Clandestina',
  'Ñandú',
  'ñandú',
  'nandu.interno',
  'cliente.com',
  '192.168.50.23',
  '10.8.0.4',
  'fe80::1c2d:3e4f:5a6b:7c8d',
  '2001:db8:85a3:0:0:8a2e:370:7334',
  'AA:BB:CC:11:22:33',
  'persona.real@correo-trampa.org',
  'correo-trampa',
  'S3cretoDeMentira',
  'sk-trampa1234567890abcd',
  'ghp_TrampaTrampaTrampa1234',
  'otra.persona',
  'servidor-nas',
  'mi-otro-sitio.test',
];

const sinTrampas = (texto: string): void => {
  const bajo = texto.toLowerCase();
  for (const t of TRAMPAS) expect(bajo, `se filtró «${t}»`).not.toContain(t.toLowerCase());
};

const ROTULOS: RotulosResumen = {
  titulo: 'Resumen técnico',
  app: 'WolfCore Dev',
  sistema: 'Sistema',
  servicios: 'Servicios',
  sinVersion: 'sin versión',
  estados: { encendido: 'encendido', apagado: 'apagado', error: 'con error' },
  errores: 'Últimos errores',
  sinErrores: 'ninguno en esta sesión',
  sinCodigo: 'sin código',
};

describe('anonimizar', () => {
  it('quita rutas personales, de proyectos y de carpetas conocidas, con cualquier barra', () => {
    const t = anonimizar(
      [
        'No se pudo leer C:\\Users\\trampa.usuaria\\AppData\\Roaming\\x.json',
        'ni c:/users/TRAMPA.USUARIA/Documents/nota.txt',
        'ni E:/Trabajo/ClienteSecreto/tienda-clandestina/.env',
        'ni D:\\DatosSecretosWolf\\etc\\nginx.conf',
        'ni /srv/clientes/ñandú-2/public/index.php',
        'ni /home/otra.persona/proyectos/app ni C:\\Users\\otra.persona\\x',
        'ni \\\\servidor-nas\\compartido\\a.txt ni ~/trampa/b',
      ].join('\n'),
      PRIVADOS,
    );
    sinTrampas(t);
    expect(t).toContain('[ruta]');
    expect(t).not.toMatch(/AppData|nginx\.conf|index\.php|\.env/);
  });

  it('quita usuario, equipo, nombres y dominios de proyectos, IP, MAC y correos', () => {
    const t = anonimizar(
      [
        'El usuario trampa.usuaria en PC-TRAMPA-77 abrió «Tienda Clandestina» (tienda-clandestina)',
        'https://tienda-clandestina.test/admin y https://pagos.clientesecreto.dev:8443/x',
        'también Ñandú 2 en http://nandu.interno.cliente.com y http://mi-otro-sitio.test',
        'desde 192.168.50.23, 10.8.0.4, fe80::1c2d:3e4f:5a6b:7c8d%eth0 y',
        '2001:db8:85a3:0:0:8a2e:370:7334, tarjeta AA:BB:CC:11:22:33',
        'escriba a persona.real@correo-trampa.org',
      ].join('\n'),
      PRIVADOS,
    );
    sinTrampas(t);
    for (const m of [
      '[usuario]',
      '[equipo]',
      '[proyecto]',
      '[dominio]',
      '[ip]',
      '[mac]',
      '[correo]',
    ])
      expect(t).toContain(m);
  });

  it('pasa por el ocultador de secretos del núcleo', () => {
    const t = anonimizar(
      'DB_PASSWORD=S3cretoDeMentira mysql://root:S3cretoDeMentira@127.0.0.1 sk-trampa1234567890abcd ghp_TrampaTrampaTrampa1234',
      PRIVADOS,
    );
    sinTrampas(t);
    expect(t).toContain('***');
  });

  it('no estropea versiones, horas ni nombres de servicios', () => {
    const texto =
      'Windows 11 Pro 10.0.26300 x64 · PHP 8.4.11 · MySQL 8.4.3 · a las 12:30:45 · std::string · puerto 3306';
    expect(anonimizar(texto, PRIVADOS)).toBe(texto);
  });

  it('aplicarlo dos veces no cambia nada', () => {
    const una = anonimizar('C:\\Users\\trampa.usuaria\\x 192.168.50.23 a@b.co', PRIVADOS);
    expect(anonimizar(una, PRIVADOS)).toBe(una);
  });

  it('una raíz sola o un valor vacío no tapan todo el texto', () => {
    const t = anonimizar('C:\\WolfCore\\bin\\php funciona', {
      usuario: '',
      equipo: null,
      carpetas: ['C:\\', ''],
      proyectos: [],
    });
    expect(t).toBe('C:\\WolfCore\\bin\\php funciona');
  });
});

describe('resumenAnonimo y textoResumen', () => {
  /** Un resumen hostil: cada campo trae algo privado, como si un servicio lo hubiera devuelto. */
  const SUCIO: ResumenTecnico = {
    app: '0.3.0 (C:\\Users\\trampa.usuaria\\AppData\\Local\\Programs\\wolf)',
    sistema: 'Windows 11 Pro 10.0.26300 x64 · PC-TRAMPA-77 · trampa.usuaria',
    servicios: [
      { nombre: 'PHP', version: '8.4.11', estado: 'encendido' },
      { nombre: 'PostgreSQL', version: null, estado: 'apagado' },
      {
        nombre: 'Nginx de Tienda Clandestina',
        version: '1.27.3 en 192.168.50.23',
        estado: 'error',
        mensaje:
          'nginx: [emerg] cannot load "E:\\Trabajo\\ClienteSecreto\\tienda-clandestina\\ssl\\tienda-clandestina.test.key" (password=S3cretoDeMentira) persona.real@correo-trampa.org',
      },
    ],
    errores: [
      {
        canal: 'servicios.iniciar',
        codigo: 'servicios.puerto_ocupado',
        cuando: '2026-12-16T10:11:12.000Z',
      },
      {
        canal: 'sitios.crear tienda-clandestina',
        codigo: null,
        cuando: 'C:\\Users\\trampa.usuaria',
      },
      { canal: 'x', codigo: 'persona.real@correo-trampa.org', cuando: '2026-12-16T10:12:00.000Z' },
    ],
  };

  it('ningún dato trampa llega al texto que se copia', () => {
    const texto = textoResumen(resumenAnonimo(SUCIO, PRIVADOS), ROTULOS);
    sinTrampas(texto);
    sinTrampas(JSON.stringify(resumenAnonimo(SUCIO, PRIVADOS)));
  });

  it('conserva lo útil: versiones, estados, canal y código de los errores', () => {
    const texto = textoResumen(resumenAnonimo(SUCIO, PRIVADOS), ROTULOS);
    expect(texto).toContain('- WolfCore Dev: 0.3.0');
    expect(texto).toContain('Windows 11 Pro 10.0.26300 x64');
    expect(texto).toContain('- PHP: 8.4.11 (encendido)');
    expect(texto).toContain('- PostgreSQL: sin versión (apagado)');
    expect(texto).toContain('(con error)');
    expect(texto).toContain('2026-12-16T10:11Z · servicios.iniciar · servicios.puerto_ocupado');
    expect(texto).toContain('[omitido] · sin código');
  });

  it('recorta: como mucho 8 errores (los últimos) y 40 servicios', () => {
    const muchos: ResumenTecnico = {
      app: '0.3.0',
      sistema: 'x',
      servicios: Array.from({ length: 60 }, (_, i) => ({
        nombre: `S${i}`,
        version: '1',
        estado: 'apagado',
      })),
      errores: Array.from({ length: 20 }, (_, i) => ({
        canal: `c${i}`,
        codigo: null,
        cuando: '2026-12-16T10:11:12.000Z',
      })),
    };
    const r = resumenAnonimo(muchos, {});
    expect(r.servicios).toHaveLength(40);
    expect(r.errores.map((e) => e.canal)).toEqual(
      Array.from({ length: 8 }, (_, i) => `c${i + 12}`),
    );
  });

  it('sin errores lo dice', () => {
    const r = resumenAnonimo({ app: '0.3.0', sistema: 'x', servicios: [], errores: [] }, {});
    expect(textoResumen(r, ROTULOS)).toContain('- ninguno en esta sesión');
  });
});

describe('rutas con espacios y fuera de la carpeta personal', () => {
  it.each([
    [
      'No se abrió C:\\Users\\Ana Pérez\\Mis clientes\\Acme Norte\\a.php: no existe',
      'No se abrió [ruta]: no existe',
    ],
    ['Carpeta «C:\\Users\\Ana Pérez» sin permiso', 'Carpeta «[ruta]» sin permiso'],
    ['Falta D:\\Clientes\\Acme Norte\\web\\.env', 'Falta [ruta]'],
    ['Falta /home/ana/Mis clientes/acme/.env', 'Falta [ruta]'],
  ])('%s', (entra, sale) => {
    expect(anonimizar(entra)).toBe(sale);
    expect(anonimizar(sale)).toBe(sale);
  });

  it('las del sistema se conservan: ayudan y no dicen nada de la persona', () => {
    const t = 'Falló C:\\Windows\\System32\\curl.exe';
    expect(anonimizar(t)).toBe(t);
  });

  it('un texto larguísimo lleno de barras no bloquea', () => {
    const inicio = performance.now();
    anonimizar('C:\\Users\\' + 'a b/'.repeat(20_000) + '"');
    expect(performance.now() - inicio).toBeLessThan(2000);
  });
});

describe('textoReporte', () => {
  const R = { hacia: 'Qué hacía', esperaba: 'Qué esperaba', paso: 'Qué pasó', sinRespuesta: '—' };

  it('lo que escribe la persona también sale sin secretos, correos, IP ni rutas personales', () => {
    const t = textoReporte(
      {
        hacia: 'Abría C:\\Users\\trampa.usuaria\\sitio con token ghp_TrampaTrampaTrampa1234',
        esperaba: 'Que respondiera en 192.168.50.23 (mi-otro-sitio.test)',
        paso: 'Me escribió persona.real@correo-trampa.org',
        resumen: null,
      },
      R,
    );
    sinTrampas(t);
    expect(t).toContain('### Qué hacía');
  });

  it('una respuesta vacía se marca y el resumen solo va si se pide', () => {
    const sin = textoReporte({ hacia: '', esperaba: ' ', paso: 'Falló', resumen: null }, R);
    expect(sin).toBe('### Qué hacía\n—\n\n### Qué esperaba\n—\n\n### Qué pasó\nFalló');
    const con = textoReporte({ hacia: '', esperaba: '', paso: 'x', resumen: '### R\n- a' }, R);
    expect(con.endsWith('### R\n- a')).toBe(true);
  });
});
