import { readFileSync } from 'node:fs';
import path from 'node:path';
import { MOTIVOS_FALTANTE } from '@pel/core';
import { describe, expect, it } from 'vitest';
import { lineasFaltantes } from '../src/renderer/utilidades/faltantes';
import { textoAviso } from '../src/shared/textosAvisos';
import { MOTIVOS_FALTANTE_P11C } from '../src/shared/textosAvisosP11c';

/**
 * N10: un respaldo al que le faltó algo de lo pedido lo dice en la ventana y en la campana, con el
 * motivo y la forma de resolverlo, en los 16 idiomas.
 */
const IDIOMAS = [
  'es',
  'en',
  'pt',
  'fr',
  'de',
  'it',
  'ru',
  'zh',
  'ja',
  'ko',
  'hi',
  'tr',
  'id',
  'pl',
  'nl',
  'uk',
] as const;
const vue = (n: string): string =>
  readFileSync(path.join(__dirname, '..', 'src', 'renderer', 'componentes', n), 'utf8');

describe('respaldo incompleto (N10)', () => {
  it('cada motivo tiene su texto, con el consejo, en los 16 idiomas', () => {
    for (const id of IDIOMAS) {
      for (const m of MOTIVOS_FALTANTE) {
        const t = MOTIVOS_FALTANTE_P11C[id]?.[m];
        expect(t, `${id}:${m}`).toBeTruthy();
        // Los que nombran algo llevan el hueco del nombre; los demás no.
        const conNombre = !['inventario_fallo', 'sin_ca', 'config_fallo'].includes(m);
        expect(t!.includes('{nombre}'), `${id}:${m}`).toBe(conNombre);
      }
    }
  });

  it('la ventana dice qué faltó y por qué, una línea por cosa, y cuenta el resto', () => {
    const lineas = lineasFaltantes(
      [
        { motivo: 'instancia_apagada', instancia: 'postgresql@17' },
        { motivo: 'volcado_fallo', instancia: 'mysql@8.4', base: 'tienda' },
      ],
      'es',
      'Y {n} más.',
    );
    expect(lineas).toHaveLength(2);
    expect(lineas[0]).toContain('postgresql@17');
    expect(lineas[0]).toContain('Enciéndala');
    expect(lineas[1]).toContain('tienda (mysql@8.4)');
    const muchas = lineasFaltantes(
      Array.from({ length: 9 }, (_, i) => ({
        motivo: 'volcado_fallo' as const,
        instancia: 'mysql@8.4',
        base: `b${i}`,
      })),
      'xx',
      'Y {n} más.',
    );
    expect(muchas).toHaveLength(7);
    expect(muchas[6]).toBe('Y 3 más.');
    // Un idioma sin tabla sale en inglés, nunca con el código a secas.
    expect(muchas[0]).toContain('could not be dumped');
  });

  it('la campana nombra lo que faltó, el motivo y cómo resolverlo, en los 16 idiomas', () => {
    for (const codigo of ['avisos.respaldo_incompleto', 'avisos.copia_incompleta']) {
      for (const id of IDIOMAS) {
        const t = textoAviso(id, {
          tipo: 'copia-seguridad',
          codigo,
          datos: {
            n: 2,
            lista: 'tienda (mysql@8.4), postgresql@17',
            motivo: 'instancia_apagada',
            primero: 'postgresql@17',
          },
        });
        expect(t.titulo, `${id}:${codigo}`).toBeTruthy();
        expect(t.cuerpo, id).toContain('tienda (mysql@8.4), postgresql@17');
        expect(t.cuerpo, id).toContain(
          MOTIVOS_FALTANTE_P11C[id]!['instancia_apagada']!.replace('{nombre}', 'postgresql@17'),
        );
        expect(t.cuerpo, id).not.toMatch(/[{}]/);
      }
    }
  });

  it('las dos ventanas muestran un aviso, no el mensaje de éxito, y marcan la copia en la lista', () => {
    const nube = vue('RespaldoNube.vue');
    expect(nube).toMatch(/v-if="hecho !== null && lineas\.length"[\s\S]*?type="warning"/);
    expect(nube).toMatch(/<NAlert v-else-if="hecho !== null" type="success">/);
    expect(nube).toContain('v-if="r.incompleta"');
    const copias = vue('SeccionCopias.vue');
    expect(copias).toContain('data-testid="copias-incompleta"');
    expect(copias).toContain('v-if="x.incompleta"');
    expect(copias).toMatch(
      /if \(r\.faltantes\.length\) message\.warning[\s\S]*?else message\.success/,
    );
  });
});
