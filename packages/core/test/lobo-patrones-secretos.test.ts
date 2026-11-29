import { describe, expect, it } from 'vitest';
import { sinSecretosIa } from '../src/ia/errores';
import { comprobarPregunta } from '../src/lobo/seguridad';
import { enmascararSecretos } from '../src/patronesSecretos';

const codigo = (f: () => unknown): string | undefined => {
  try {
    f();
  } catch (e) {
    return (e as { codigo?: string }).codigo;
  }
  return undefined;
};

describe('patrones de secretos nuevos (F10, revisión M1)', () => {
  it('enmascara claves de acceso de AWS (AKIA + 16)', () => {
    const t = enmascararSecretos('mi acceso es AKIAIOSFODNN7EXAMPLE ok');
    expect(t).not.toContain('IOSFODNN7EXAMPLE');
    expect(enmascararSecretos('AKIA1234 corto')).toBe('AKIA1234 corto');
  });

  it('enmascara claves privadas PEM, con o sin cuerpo', () => {
    const solo = enmascararSecretos('-----BEGIN RSA PRIVATE KEY-----');
    expect(solo).not.toBe('-----BEGIN RSA PRIVATE KEY-----');
    const cuerpo = enmascararSecretos(
      'x\n-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkq\nabcdef\n-----END PRIVATE KEY-----\ny',
    );
    expect(cuerpo).not.toContain('MIIEvQ');
    expect(cuerpo).toContain('y');
    // Idempotente.
    expect(enmascararSecretos(cuerpo)).toBe(cuerpo);
    // Una clave pública no es un secreto.
    expect(enmascararSecretos('-----BEGIN PUBLIC KEY-----')).toBe('-----BEGIN PUBLIC KEY-----');
  });

  it('enmascara asignaciones de .env con *_PASS, *_PASSWORD, *_PWD y PASS (PWD suelto no)', () => {
    for (const v of ['DB_PASS', 'MAIL_PASSWORD', 'REDIS_PWD', 'PASS', 'APP_SECRET']) {
      const t = enmascararSecretos(`${v}=Valor-Muy-Secreto-1`);
      expect(t, v).not.toContain('Valor-Muy-Secreto-1');
    }
    expect(enmascararSecretos('BYPASS=1')).toBe('BYPASS=1');
    // Minúsculas: la regla es insensible a mayúsculas solo en el nombre.
    for (const v of ['db_pass', 'db_pwd', 'mail_password', 'api_token', 'app_secret']) {
      expect(enmascararSecretos(`${v}=Valor-Muy-Secreto-1`), v).not.toContain(
        'Valor-Muy-Secreto-1',
      );
    }
    expect(enmascararSecretos('db_name=Valor-Normal-1')).toBe('db_name=Valor-Normal-1');
    // PWD suelto es el directorio actual: no es un secreto.
    expect(enmascararSecretos('PWD=/home/ana/proyecto')).toBe('PWD=/home/ana/proyecto');
    expect(enmascararSecretos('pwd=/tmp')).toBe('pwd=/tmp');
    expect(enmascararSecretos('APP_NAME=Tienda')).toBe('APP_NAME=Tienda');
  });
});

describe('los patrones compartidos siguen sirviendo a F4 y a los registros', () => {
  it('sinSecretosIa (errores de proveedores y combos) también los cubre', () => {
    expect(sinSecretosIa('fallo con AKIAIOSFODNN7EXAMPLE y DB_PASS=abc12345')).not.toMatch(
      /IOSFODNN7|abc12345/,
    );
    expect(sinSecretosIa('el modelo no existe (404)')).toBe('el modelo no existe (404)');
  });
});

describe('pregunta de Lobo con rótulos de secreto (F10, revisión M1)', () => {
  it('rechaza «contraseña:», «password:», «token:», «clave:», «secret:» con un valor', () => {
    for (const t of [
      'mi contraseña: Sup3rSecreta!',
      'password: hunter2hunter2',
      'el token = abcdef123',
      'clave: 12345678',
      'secret: valorvalor',
      'DB_PASS=Valor-Muy-Secreto-1',
      'AKIAIOSFODNN7EXAMPLE',
      '-----BEGIN RSA PRIVATE KEY-----',
    ]) {
      expect(
        codigo(() => comprobarPregunta(t)),
        t,
      ).toBe('lobo.datos_sensibles');
    }
  });

  it('deja pasar preguntas normales sobre contraseñas y claves', () => {
    for (const t of [
      '¿Cómo cambio la contraseña de MySQL?',
      '¿Dónde se guarda la clave de ngrok?',
      'How do I reset the root password?',
      '¿Qué es el token de Cloudflare y para qué sirve?',
      'La contraseña: ¿cómo la veo?',
    ]) {
      expect(
        codigo(() => comprobarPregunta(t)),
        t,
      ).toBeUndefined();
    }
  });
});
