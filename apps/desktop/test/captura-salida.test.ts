import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// G0. La ventana de captura (sin marco, encima de todo, sin minimizar) debe tener siempre salida, y
// «Texto» debe abrir su campo. Se reprodujeron en un navegador real: el clic del lienzo devolvía el
// foco al cuerpo y el `blur` descartaba el campo vacío al instante. Aquí se vigilan por el código.
const leer = (r: string): string => readFileSync(join(__dirname, '..', r), 'utf8');

describe('ventana de captura: salida y texto (G0)', () => {
  const vue = leer('src/renderer/captura/Captura.vue');
  const plantilla = vue.slice(vue.indexOf('<template>'), vue.indexOf('</template>\n\n<style>'));

  it('el botón de salir está fuera de cualquier fase y llama a cerrar', () => {
    const i = plantilla.indexOf('data-testid="captura-salir"');
    expect(i).toBeGreaterThan(0);
    const antes = plantilla.slice(0, i);
    // Al llegar al botón no queda ningún v-if/v-else-if de fase abierto sin cerrar.
    expect(antes.lastIndexOf('</template>')).toBeGreaterThan(
      antes.lastIndexOf('<template v-else>'),
    );
    expect(plantilla.slice(i, i + 400)).toContain('@click="cerrar"');
  });

  it('el lienzo cancela mousedown para que el campo de texto no pierda el foco', () => {
    const lienzo = plantilla.slice(plantilla.indexOf('<canvas\n        ref="lienzo"'));
    expect(lienzo.slice(0, lienzo.indexOf('></canvas>'))).toContain('@mousedown.prevent');
  });

  it('al abrirse enfoca solo la ventana de captura, sin robar el foco de toda la app', () => {
    const el = leer('src/main/capturaElectron.ts');
    expect(el).not.toContain('app.focus');
    expect(el).toContain('v.focus()');
    expect(el).toContain('v.moveTop()');
  });
});
