import { describe, expect, it } from 'vitest';
import { enmascararSecretos } from '../src/patronesSecretos';

/** Secretos en los formatos que imprime un proyecto (dump de PHP, JSON) y claves de servicios. */
describe('enmascararSecretos: array de PHP, JSON y claves de servicios', () => {
  const SECRETO = 'Zx9-Clave.Muy_Secreta';

  it.each([
    ['dump de PHP', `"password" => "${SECRETO}"`],
    ['array de PHP con comillas simples', `'DB_PASSWORD' => '${SECRETO}',`],
    ['JSON', `{"host":"db","password": "${SECRETO}","port":3306}`],
    ['JSON pegado', `{"api_key":"${SECRETO}"}`],
    ['clave compuesta', `"stripe.secret_key" => '${SECRETO}'`],
    ['token', `'access_token' : "${SECRETO}"`],
    ['con comilla escapada', `"password" => "ab\\"${SECRETO}"`],
  ])('%s', (_n, texto) => {
    const r = enmascararSecretos(texto);
    expect(r).not.toContain(SECRETO);
    expect(r).toContain('***');
  });

  it('conserva la clave y lo que no es secreto', () => {
    expect(enmascararSecretos(`"host" => "db", "password" => "${SECRETO}", "port" => 3306`)).toBe(
      '"host" => "db", "password" => ***, "port" => 3306',
    );
    // Un valor sin comillas (null, un número) no es un secreto escrito.
    expect(enmascararSecretos('"password" => null')).toBe('"password" => null');
    expect(enmascararSecretos('{"max_tokens": 4096, "nombre": "tienda"}')).toBe(
      '{"max_tokens": 4096, "nombre": "tienda"}',
    );
  });

  it('claves de Stripe, tokens de Slack y JWT sueltos', () => {
    const stripe = `sk_live_${'a1B2'.repeat(6)}`;
    const restringida = `rk_test_${'c3D4'.repeat(6)}`;
    const webhook = `whsec_${'e5F6'.repeat(8)}`;
    const slack = `xoxb-${'1234567890'}-${'abcdefghij'}`;
    const parte = (o: object): string => Buffer.from(JSON.stringify(o)).toString('base64url');
    const jwt = `${parte({ alg: 'HS256', typ: 'JWT' })}.${parte({ sub: '1234567890' })}.${'f'.repeat(43)}`;
    const r = enmascararSecretos(
      `stripe ${stripe} y ${restringida}; ${webhook}; slack ${slack}; sesión ${jwt} fin`,
    );
    for (const s of [stripe, restringida, webhook, slack, jwt]) expect(r).not.toContain(s);
    expect(r).toBe(
      'stripe sk_live_*** y rk_test_***; whsec_***; slack xoxb-***; sesión eyJ*** fin',
    );
  });

  it('no toca identificadores parecidos que no son secretos', () => {
    const texto = 'task_live_view pk_live_publica xoxo-abrazos eyJ.corto';
    expect(enmascararSecretos(texto)).toBe(texto);
  });
});
