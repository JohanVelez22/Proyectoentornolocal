import { describe, expect, it } from 'vitest';
import { diccionarios } from '../src/renderer/i18n';
import { comandoChmod, desdeOctal } from '../src/renderer/utilidades/chmod';
import { decodificarJwt } from '../src/renderer/utilidades/herramientas';
import { errorWifi } from '../src/renderer/utilidades/qrWifi';

// Mejoras pequeñas de la revisión de Herramientas (segunda mitad): lógica pura.
const b64 = (o: unknown): string =>
  btoa(JSON.stringify(o)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const jwt = (carga: unknown): string => `${b64({ alg: 'HS256' })}.${b64(carga)}.firma`;

describe('chmod: el comando de ejemplo', () => {
  it('un nombre que empieza por guion no se lee como una opción de chmod', () => {
    const p = desdeOctal('755')!;
    expect(comandoChmod(p, '-R')).toBe('chmod 755 -- -R');
    expect(comandoChmod(p, '-mi archivo')).toBe("chmod 755 -- '-mi archivo'");
    expect(comandoChmod(p, 'datos/-x')).toBe('chmod 755 datos/-x');
  });
});

describe('QR de Wi-Fi: la contraseña WPA se mide en bytes', () => {
  it('32 letras con tilde son 64 bytes: no caben en una frase WPA (8 a 63)', () => {
    const base = { ssid: 'casa', seguridad: 'WPA' as const };
    expect(errorWifi({ ...base, clave: 'ñ'.repeat(32) })).toBe('claveWpa');
    expect(errorWifi({ ...base, clave: 'ñ'.repeat(31) })).toBeNull();
    expect(errorWifi({ ...base, clave: 'a'.repeat(63) })).toBeNull();
    expect(errorWifi({ ...base, clave: 'ñ'.repeat(4) })).toBeNull();
  });
});

describe('JWT: fechas legibles', () => {
  it('devuelve cuándo vence y cuándo se emitió, en milisegundos', () => {
    const r = decodificarJwt(jwt({ exp: 1_800_000_000, iat: 1_700_000_000 }), 1_750_000_000_000);
    expect(r.vence).toBe(1_800_000_000_000);
    expect(r.emitido).toBe(1_700_000_000_000);
    expect(r.vencido).toBe(false);
  });
  it('sin exp ni iat (o con valores que no son fechas) no inventa nada', () => {
    const r = decodificarJwt(jwt({ exp: 'pronto', iat: 1e300 }));
    expect(r.vence).toBeNull();
    expect(r.emitido).toBeNull();
    expect(r.vencido).toBeNull();
  });
});

describe('Textos', () => {
  it('los nuevos están en todos los idiomas y los que ya no se usan se quitaron', () => {
    for (const [idioma, d] of Object.entries(diccionarios)) {
      const h = d.herramientas as unknown as Record<string, Record<string, unknown>>;
      expect(typeof h['regex']!['recortado'], idioma).toBe('string');
      expect(typeof h['markdown']!['copiarHtml'], idioma).toBe('string');
      expect(typeof h['bom']!['ocupado'], idioma).toBe('string');
      expect((h['cripto']!['jwtVence'] as (f: string) => string)('X'), idioma).toContain('X');
      expect((h['cripto']!['jwtEmitido'] as (f: string) => string)('X'), idioma).toContain('X');
      expect(h['qr']!['descargado'], idioma).toBeUndefined();
      expect(h['qrWifi']!['descargado'], idioma).toBeUndefined();
      expect(
        (d as unknown as { dialogoQr: Record<string, unknown> }).dialogoQr['descargado'],
      ).toBeUndefined();
    }
  });
});
