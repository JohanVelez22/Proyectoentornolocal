import { describe, expect, it } from 'vitest';
import {
  buscarSecretos,
  MARCA_SECRETO_QUITADO,
  MAX_HALLAZGOS_CHAT,
  quitarSecretos,
} from '../src/chat/guardia';

const KEY_SK = 'sk-proj-AbCdEfGh1234567890ZyXwVuTs';
const KEY_GH = 'ghp_0123456789abcdefghijklmnopqrstuvwxyzAB';
const KEY_AWS = 'AKIAIOSFODNN7EXAMPLE';
const TG = '123456789:AAHdqTcvCH1vGWJxfSeofSAs0K5PALDsaw0';
const PEM =
  '-----BEGIN RSA PRIVATE KEY-----\nMIIBOgIBAAJBAKj34GkxFhD90vcNLYLInFEX6Ppy1tPf9Cnzj4p4WGeKLs1Pt8Qu\n-----END RSA PRIVATE KEY-----';

describe('guardia de secretos del chat', () => {
  it('un texto normal, con código y rutas, no tiene hallazgos', () => {
    const t = [
      'Tengo este error en packages/core/src/ia/clienteAnthropic.ts:',
      '```ts',
      'const x = await fetch("https://ejemplo.com/api?page=2");',
      'if (a -pretty) { run("git log -p -n 3") }',
      '```',
      'Commit 4b825dc642cb6eb9a060e54bf8d69288fbee4904 y sha256 ' + 'a'.repeat(64),
      'Id 123e4567-e89b-12d3-a456-426614174000',
    ].join('\n');
    expect(buscarSecretos(t)).toEqual([]);
    expect(quitarSecretos(t)).toBe(t);
  });

  it('la ruta de una dirección web no es un secreto; un token en la consulta sí', () => {
    const url =
      'https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg/2044px-WhatsApp.svg.png';
    expect(quitarSecretos(`Logo: ${url}`)).toBe(`Logo: ${url}`);
    const conToken = `https://api.ejemplo.com/v1?token=${'aB3'.repeat(12)}`;
    expect(quitarSecretos(conToken)).toContain('[secreto quitado]');
  });

  it('los tokens que van en la ruta, webhooks y remotos de GitLab sí se quitan', () => {
    const tok = 'Xy7'.repeat(23);
    const slack = `https://hooks.slack.com/services/T0ABCDEF1/B0ABCDEF2/${'aB3d'.repeat(6)}`;
    const discord = `https://discord.com/api/webhooks/123456789012345678/${tok}`;
    const gitlab = `https://glpat-${'q9W'.repeat(7)}@gitlab.com/equipo/app.git`;
    const ruta = `https://x.com/download/${'k4M'.repeat(12)}`;
    for (const [url, secreto] of [
      [slack, 'aB3d'.repeat(6)],
      [discord, tok],
      [gitlab, 'q9W'.repeat(7)],
      [ruta, 'k4M'.repeat(12)],
    ] as const) {
      const t = quitarSecretos(`Use ${url} por favor`);
      expect(t, url).not.toContain(secreto);
    }
    // Y la ruta normal de una imagen sigue entera.
    const img = 'https://cdn.ejemplo.com/assets/2026/12/fondo-principal-de-la-portada-version2.png';
    expect(quitarSecretos(img)).toBe(img);
  });
  it('detecta claves de IA, GitHub, AWS, tokens de Telegram y cabeceras', () => {
    for (const secreto of [KEY_SK, KEY_GH, KEY_AWS, TG, 'Bearer abcdef0123456789abcdef']) {
      const t = `Mi clave es ${secreto} gracias`;
      const h = buscarSecretos(t);
      expect(h.length, secreto).toBeGreaterThan(0);
      expect(quitarSecretos(t), secreto).not.toContain(secreto.split(' ').pop()!);
      expect(quitarSecretos(t)).toContain(MARCA_SECRETO_QUITADO);
    }
  });

  it('detecta «contraseña: valor» y las variables de un .env', () => {
    const t = 'contraseña: hunter2hunter2\nDB_PASSWORD=supersecreta\nAPI_KEY=abc123';
    const h = buscarSecretos(t);
    expect(h.some((x) => x.tipo === 'rotulado' || x.tipo === 'clave')).toBe(true);
    const limpio = quitarSecretos(t);
    expect(limpio).not.toContain('hunter2hunter2');
    expect(limpio).not.toContain('supersecreta');
    expect(limpio).not.toContain('abc123');
  });

  it('una clave privada PEM se quita entera', () => {
    const t = `antes\n${PEM}\ndespués`;
    const h = buscarSecretos(t);
    expect(h).toHaveLength(1);
    expect(h[0]!.tipo).toBe('privada');
    expect(quitarSecretos(t)).toBe(`antes\n${MARCA_SECRETO_QUITADO}\ndespués`);
  });

  it('una cadena larga opaca con letras y números es un hallazgo; una sola palabra larga, no', () => {
    const opaca = 'Zm9vYmFyYmF6cXV4MTIzNDU2Nzg5MGFiY2RlZmdoaWo=';
    expect(buscarSecretos(`token ${opaca}`).some((x) => x.tipo === 'opaca')).toBe(true);
    expect(buscarSecretos('Supercalifragilisticoespialidosoextraordinariamente')).toEqual([]);
  });

  it('la vista previa nunca trae el secreto entero', () => {
    const h = buscarSecretos(`clave ${KEY_SK}`);
    expect(h[0]!.vista).not.toContain(KEY_SK);
    expect(h[0]!.vista.length).toBeLessThan(KEY_SK.length);
    expect(h[0]!.vista.startsWith('sk-')).toBe(true);
  });

  it('los hallazgos solapados se unen y vienen en orden', () => {
    const t = `${KEY_GH} y luego ${KEY_SK}`;
    const h = buscarSecretos(t);
    expect(h.map((x) => x.inicio)).toEqual([...h.map((x) => x.inicio)].sort((a, b) => a - b));
    for (let i = 1; i < h.length; i++) expect(h[i]!.inicio).toBeGreaterThanOrEqual(h[i - 1]!.fin);
  });

  it('quitar es idempotente y deja el resto del texto intacto', () => {
    const t = `hola ${KEY_SK} adiós`;
    const una = quitarSecretos(t);
    expect(una).toBe(`hola ${MARCA_SECRETO_QUITADO} adiós`);
    expect(quitarSecretos(una)).toBe(una);
  });

  it('con muchísimos hallazgos solo se listan los primeros, pero se quitan todos', () => {
    const t = Array.from(
      { length: 80 },
      (_, i) => `sk-aaaaaaaa${String(i).padStart(4, '0')}x`,
    ).join(' ');
    expect(buscarSecretos(t).length).toBe(MAX_HALLAZGOS_CHAT);
    expect(quitarSecretos(t)).not.toMatch(/sk-aaaaaaaa/);
  });

  it('un texto enorme se examina sin colgarse', () => {
    const t = `${'a '.repeat(200_000)}${KEY_SK}`;
    const ini = performance.now();
    expect(buscarSecretos(t).length).toBe(1);
    expect(performance.now() - ini).toBeLessThan(3000);
  });
});
