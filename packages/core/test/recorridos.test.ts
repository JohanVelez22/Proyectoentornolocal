/**
 * Recorridos (pruebas de recorrido funcionales): modelo de pasos, formato .md legible (ida y
 * vuelta), y las dos reglas de seguridad de QA: una credencial nunca va en claro en el .md, y un
 * recorrido solo corre contra un origen local (uno externo se rechaza). Todo esto es lógica pura,
 * sin navegador.
 */
import { describe, expect, it } from 'vitest';
import { pasoEscribir } from '../src/recorridos/construir';
import { parsearRecorrido, RecorridoMalFormado, serializarRecorrido } from '../src/recorridos/md';
import { origenPermitido } from '../src/recorridos/origen';
import {
  esCampoSensible,
  esIdSecretoRecorrido,
  RecorridoSchema,
  type Recorrido,
} from '../src/recorridos/tipos';

const EJEMPLO: Recorrido = {
  nombre: 'Iniciar sesión',
  origen: 'http://localhost:8080',
  pasos: [
    { tipo: 'ir', ruta: '/login' },
    { tipo: 'escribir', campo: 'correo', valor: { texto: 'demo@local.test' } },
    { tipo: 'escribir', campo: 'clave', valor: { secreto: 'recorrido:abc:clave' } },
    { tipo: 'pulsar', objetivo: 'Entrar' },
    { tipo: 'verTexto', texto: 'Panel' },
    { tipo: 'verEstado', codigo: 200 },
    { tipo: 'esperar', ms: 500 },
  ],
};

describe('Recorridos · modelo y .md', () => {
  it('ida y vuelta: serializar y volver a parsear da el mismo recorrido', () => {
    const md = serializarRecorrido(EJEMPLO);
    expect(parsearRecorrido(md)).toEqual(EJEMPLO);
  });

  it('el schema valida el ejemplo', () => {
    expect(RecorridoSchema.safeParse(EJEMPLO).success).toBe(true);
  });

  it('parseo tolerante: comillas rectas y verbos en mayúsculas', () => {
    const md = [
      '# Recorrido: Prueba',
      'Origen: http://127.0.0.1:3000',
      '',
      '1. IR A /inicio',
      '2. Pulsar "Entrar"',
      '3. Comprobar que responde 200',
    ].join('\n');
    const r = parsearRecorrido(md);
    expect(r.pasos).toEqual([
      { tipo: 'ir', ruta: '/inicio' },
      { tipo: 'pulsar', objetivo: 'Entrar' },
      { tipo: 'verEstado', codigo: 200 },
    ]);
  });

  it('rechaza una ruta «ir» a un sitio externo o protocolo-relativa (QA)', () => {
    for (const ruta of ['https://example.com', '//example.com', 'javascript:alert(1)']) {
      const md = ['# Recorrido: Mala', 'Origen: http://localhost:8080', '', `1. Ir a ${ruta}`].join(
        '\n',
      );
      expect(() => parsearRecorrido(md), ruta).toThrow(RecorridoMalFormado);
    }
  });

  it('acepta rutas relativas del mismo sitio', () => {
    const md = ['# Recorrido: Bien', 'Origen: http://localhost:8080', '', '1. Ir a /panel'].join(
      '\n',
    );
    expect(parsearRecorrido(md).pasos[0]).toEqual({ tipo: 'ir', ruta: '/panel' });
  });

  it('una línea inválida se rechaza con su número de línea y no devuelve nada', () => {
    const md = ['# Recorrido: Mala', '', '1. Ir a /x', '2. Haz algo raro'].join('\n');
    try {
      parsearRecorrido(md);
      expect.unreachable('debió lanzar');
    } catch (e) {
      expect(e).toBeInstanceOf(RecorridoMalFormado);
      expect((e as RecorridoMalFormado).linea).toBe(4);
    }
  });
});

describe('Recorridos · credenciales nunca en claro (QA 1)', () => {
  it('esCampoSensible reconoce campos de contraseña/clave/token', () => {
    for (const c of ['clave', 'Password', 'contraseña', 'api_token', 'MI_SECRET', 'passphrase'])
      expect(esCampoSensible(c), c).toBe(true);
    for (const c of ['correo', 'nombre', 'q', 'ciudad']) expect(esCampoSensible(c), c).toBe(false);
  });

  it('pasoEscribir guarda un campo sensible como referencia a secreto, no como texto', () => {
    const { paso, secreto } = pasoEscribir('clave', 'SuperSecreta123', 'r1');
    expect(paso.valor).toEqual({ secreto: 'recorrido:r1:clave' });
    expect(secreto).toEqual({ id: 'recorrido:r1:clave', valor: 'SuperSecreta123' });
  });

  it('pasoEscribir deja un campo normal como texto, sin secreto', () => {
    const { paso, secreto } = pasoEscribir('correo', 'demo@local.test', 'r1');
    expect(paso.valor).toEqual({ texto: 'demo@local.test' });
    expect(secreto).toBeUndefined();
  });

  it('el .md producido NO contiene el valor tecleado en un campo de contraseña', () => {
    const { paso } = pasoEscribir('password', 'SuperSecreta123', 'r1');
    const md = serializarRecorrido({ nombre: 'X', origen: 'http://localhost:8080', pasos: [paso] });
    expect(md).not.toContain('SuperSecreta123');
    expect(md).toContain('recorrido:r1:password');
  });
});

describe('Recorridos · solo origen local (QA 2)', () => {
  it('acepta orígenes locales', () => {
    for (const o of [
      'http://localhost:8080',
      'http://127.0.0.1:3000',
      'https://miapp.test',
      'http://sub.localhost:5173',
      'http://[::1]:9000',
      '',
    ])
      expect(origenPermitido(o).ok, o).toBe(true);
  });

  it('rechaza un recorrido importado que apunta a un sitio externo', () => {
    for (const o of ['https://evil.example.com', 'http://8.8.8.8', 'https://github.com'])
      expect(origenPermitido(o).ok, o).toBe(false);
    const r = origenPermitido('https://evil.example.com');
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.motivo.length).toBeGreaterThan(0);
  });
});

describe('Recorridos · seguridad de la referencia a secreto (hueco de QA)', () => {
  const conSecreto = (id: string): unknown => ({
    nombre: 'Login',
    origen: 'http://localhost:8080',
    pasos: [
      { tipo: 'ir', ruta: '/login' },
      { tipo: 'escribir', campo: 'clave', valor: { secreto: id } },
    ],
  });

  it('acepta solo ids con prefijo recorrido: y forma acotada', () => {
    for (const id of [
      'recorrido:abc:clave',
      'recorrido:s1:iniciar-sesion:clave',
      'recorrido:mi-sitio:flujo:token',
    ])
      expect(esIdSecretoRecorrido(id), id).toBe(true);
    for (const id of [
      'pgadmin:clave',
      'lector:miapp',
      'bd:miapp',
      'ia:openai',
      'http:deadbeef',
      'virustotal',
      'recorrido:../otro:clave',
      'recorrido:abc:CLAVE', // el campo va en minúsculas
      'recorrido:clave', // sin campo
      'recorrido:a:b:c:d:e', // demasiados segmentos
    ])
      expect(esIdSecretoRecorrido(id), id).toBe(false);
  });

  it('el esquema rechaza una referencia a secreto de otro prefijo', () => {
    for (const id of ['pgadmin:clave', 'lector:miapp', 'recorrido:../x:y', 'recorrido:clave'])
      expect(RecorridoSchema.safeParse(conSecreto(id)).success, id).toBe(false);
    expect(RecorridoSchema.safeParse(conSecreto('recorrido:abc:clave')).success).toBe(true);
  });

  it('el parser del .md rechaza una referencia a secreto peligrosa', () => {
    const md = [
      '# Recorrido: Login',
      'Origen: http://localhost:8080',
      '',
      '1. Ir a /login',
      '2. Escribir «clave» con el secreto «pgadmin:clave»',
    ].join('\n');
    expect(() => parsearRecorrido(md)).toThrow(RecorridoMalFormado);
  });
});
