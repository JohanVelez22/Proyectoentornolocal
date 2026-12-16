import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { en } from '../src/renderer/i18n/en';
import { es } from '../src/renderer/i18n/es';

const vista = readFileSync(
  join(__dirname, '..', 'src', 'renderer', 'componentes', 'herramientas', 'CompartirFtp.vue'),
  'utf8',
);

describe('FTP de Compartir: lo que la ventana dice de la revisión de seguridad (ronda usuario)', () => {
  it('cambio de red (B4): aviso propio al dejar de compartir con fin «red»', () => {
    expect(vista).toContain("estado?.fin === 'red'");
    expect(vista).toContain('tf.finRed');
    expect(es.herramientas.compartir.ftp.finRed).toMatch(/cambió de red/);
  });

  it('subidas por FTP (B1): tamaño de cada una y aviso de que puede estar incompleta', () => {
    expect(vista).toContain('recibidos.some((a) => a.porFtp)');
    expect(vista).toContain('tf.posibleIncompleto');
    expect(es.herramientas.compartir.ftp.posibleIncompleto).toMatch(/incompleto/);
    expect(en.herramientas.compartir.ftp.posibleIncompleto).toMatch(/incomplete/);
  });

  it('registro (B5 y B2): la IP bloqueada (421) y el intruso del canal pasivo se distinguen', () => {
    expect(vista).toContain('a.codigo === 421');
    expect(vista).toContain('tf.entradaBloqueada');
    expect(vista).toContain("a.metodo === 'PASV'");
    expect(es.herramientas.compartir.ftp.entradaBloqueada).toMatch(/15 min/);
  });
});
