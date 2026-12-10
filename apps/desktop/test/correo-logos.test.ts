import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PRESETS_SMTP } from '@pel/core';
import { describe, expect, it } from 'vitest';
import { idLogoCorreo, logoDe, monograma } from '../src/renderer/utilidades/logosTecnologia';

/**
 * Correo › Proveedores SMTP (ronda del 11 dic, P2): cada proveedor con su propio icono. Los que
 * están en Simple Icons llevan su logo; los demás, su monograma; nunca el mismo sobre para todos.
 */
describe('logo de cada proveedor de correo', () => {
  it('los presets con logo en Simple Icons lo encuentran por su servidor', () => {
    const esperado: Record<string, string> = {
      mailtrap: 'mailtrap',
      resend: 'resend',
      brevo: 'brevo',
      mailgun: 'mailgun',
      gmail: 'gmail',
    };
    for (const p of PRESETS_SMTP) {
      const id = idLogoCorreo(p.host);
      expect(id, p.id).toBe(esperado[p.id] ?? null);
      if (id) expect(logoDe(id)?.tipo, p.id).toBe('marca');
    }
  });

  it('un dominio parecido no se confunde con el del proveedor', () => {
    expect(idLogoCorreo('smtp.notgmail.com')).toBeNull();
    expect(idLogoCorreo('smtp.eu.mailgun.org')).toBe('mailgun');
  });

  it('el monograma son dos letras en mayúscula', () => {
    expect(monograma('Amazon SES')).toBe('AS');
    expect(monograma('SendGrid')).toBe('SE');
    expect(monograma('smtp2go')).toBe('SM');
  });

  it('la tarjeta usa el logo o el monograma', () => {
    const s = readFileSync(
      join(__dirname, '..', 'src', 'renderer', 'componentes', 'SeccionProveedoresSmtp.vue'),
      'utf8',
    );
    expect(s).toContain('idLogoCorreo(p.host)');
    expect(s).toContain('monograma(p.nombre)');
  });
});
