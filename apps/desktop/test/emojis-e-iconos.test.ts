import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { EMOJI_CAPACIDAD } from '../src/renderer/utilidades/capacidadesModelo';

const RAIZ = path.resolve(__dirname, '../src/renderer');
const SIMBOLO = /[\u25a0-\u25ff\u2600-\u27bf\u2b00-\u2bff]|\p{Extended_Pictographic}/u;

/** Texto fijo de una plantilla: sin comentarios, etiquetas ni `{{ expresiones }}`. */
const textoFijo = (src: string): string =>
  (/<template>[\s\S]*<\/template>/.exec(src)?.[0] ?? '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/"[^"]*"/g, '""')
    .replace(/<[^>]*>/g, ' ');

describe('norma de emojis e iconos (docs/convencion-botones.md)', () => {
  it('ninguna plantilla usa un símbolo escrito como icono', () => {
    const malos = readdirSync(RAIZ, { recursive: true, encoding: 'utf8' })
      .filter((f) => f.endsWith('.vue'))
      // Imitan una terminal: sus marcas son texto de consola.
      .filter((f) => !/(ConsolaPrueba|TemasOhMyPosh)\.vue$/.test(f))
      .flatMap((f) => {
        const m = SIMBOLO.exec(textoFijo(readFileSync(path.join(RAIZ, f), 'utf8')));
        return m ? [`${f}: ${m[0]}`] : [];
      });
    expect(malos).toEqual([]);
  });

  it('todos los emojis de capacidades salen a color', () => {
    for (const e of Object.values(EMOJI_CAPACIDAD))
      expect(/^\p{Emoji_Presentation}$|^\p{Emoji}\uFE0F$/u.test(e), e).toBe(true);
    expect(new Set(Object.values(EMOJI_CAPACIDAD)).size).toBe(7);
  });
});
