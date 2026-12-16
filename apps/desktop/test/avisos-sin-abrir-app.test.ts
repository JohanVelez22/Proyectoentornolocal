import { IDIOMAS_UI } from '@pel/core';
import { describe, expect, it } from 'vitest';
import { TIPOS_AVISO } from '../../../packages/core/src/avisos/tipos';
import { CODIGOS_AVISO, textoAviso } from '../src/shared/textosAvisos';

// Cierre: los avisos decían «Abra WolfCore Dev para ver el detalle» también en el centro de avisos,
// es decir, estando ya dentro de la app. Ahora nombran la sección (Servicios, el Doctor, Ajustes ›
// Copias de seguridad, la salud de los discos) o la sección correspondiente, en todos los idiomas.
const ABRIR_APP =
  /(Abra|Open|Abra o|Ouvrez|Öffnen Sie|Apra|Откройте|Відкрийте|Buka|Otwórz|Mở|เปิด|Öppna|Deschideți|Ανοίξτε)\s+(o |το )?WolfCore Dev|WolfCore Dev\s*(を開|를 여|खोल|uygulamasını açın|’i açın)|打开 WolfCore Dev|Szczegóły w WolfCore Dev|v aplikaci WolfCore Dev/;

describe('avisos sin «abra WolfCore Dev»', () => {
  it('ningún tipo genérico ni código manda abrir la app, en ningún idioma', () => {
    const datos = { nombre: 'MySQL', modelo: 'Disco', errores: 2, nombres: 'x', origen: 'manual' };
    for (const idioma of IDIOMAS_UI) {
      for (const tipo of TIPOS_AVISO) {
        const t = textoAviso(idioma, { tipo, codigo: 'sin.texto.propio', datos: {} });
        expect(t.cuerpo, `${idioma} ${tipo}`).not.toMatch(ABRIR_APP);
        expect(t.cuerpo, `${idioma} ${tipo}`).toBeTruthy();
      }
      for (const codigo of CODIGOS_AVISO) {
        const t = textoAviso(idioma, { tipo: 'servicio-caido', codigo, datos });
        expect(t.cuerpo, `${idioma} ${codigo}`).not.toMatch(ABRIR_APP);
      }
    }
  });

  it('un servicio caído lleva a Servicios', () => {
    const t = (i: 'es' | 'en') =>
      textoAviso(i, {
        tipo: 'servicio-caido',
        codigo: 'avisos.servicio_caido',
        datos: { nombre: 'MySQL' },
      }).cuerpo;
    expect(t('es')).toBe('MySQL dejó de funcionar. Abra Servicios para ver el detalle.');
    expect(t('en')).toBe('MySQL stopped working. Open Services for details.');
  });
});
