import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { diccionarios } from '../src/renderer/i18n';
import { GRUPOS_NAV } from '../src/renderer/navegacion';
import { PANTALLAS, PESTANAS_TELEGRAM } from '../src/renderer/rutas';
import { usoDelModelo } from '../src/renderer/utilidades/selectorModelo';

const RENDERER = join(__dirname, '..', 'src', 'renderer');
const leer = (...r: string[]): string => readFileSync(join(RENDERER, ...r), 'utf8');
const PESTANAS = ['Conexion', 'Conversacion', 'Modelo', 'Eventos', 'Comandos', 'Seguridad'].map(
  (n) => leer('componentes', 'telegram', `Pestana${n}.vue`),
);
const VISTA = leer('vistas', 'Telegram.vue');
const MARCO = leer('componentes', 'Marco.vue');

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
];
type Hoja = Record<string, unknown>;
const hojas = (o: Hoja, pre = ''): Record<string, string> =>
  Object.entries(o).reduce<Record<string, string>>((acc, [k, v]) => {
    if (typeof v === 'string') acc[pre + k] = v;
    else if (v && typeof v === 'object') Object.assign(acc, hojas(v as Hoja, `${pre}${k}.`));
    return acc;
  }, {});
const marcas = (t: string): string[] => (t.match(/\{\w+\}/g) ?? []).sort();

describe('pantalla Telegram: ruta y navegación', () => {
  it('tiene ruta con pestañas, entrada en la barra lateral y título', () => {
    const p = PANTALLAS.find((x) => x.name === 'telegram')!;
    expect(p.path).toContain('/telegram/:pestana(');
    expect(PESTANAS_TELEGRAM).toEqual([
      'conexion',
      'conversacion',
      'modelo',
      'eventos',
      'comandos',
      'seguridad',
    ]);
    expect(GRUPOS_NAV.flatMap((g) => g.secciones)).toContain('telegram');
    // P11: el elemento de la navegación pasa a ser «Control remoto» (Telegram y WhatsApp dentro).
    expect(diccionarios['es'].nav.telegram).toBe('Control remoto');
  });

  it('el indicador llega en un solo clic: ruta con pestaña explícita y foco, y la vista lo aplica', () => {
    // Con la pestaña explícita no se hereda la que estuviera abierta (otra no tiene la tarjeta).
    expect(MARCO).toMatch(/params: \{ pestana: 'conexion' \}/);
    expect(MARCO).toMatch(/query: \{ foco: 'telegram' \}/);
    expect(VISTA).toMatch(/useFoco\(\)/);
    expect(PESTANAS[0]).toMatch(/data-foco="telegram"/);
  });

  it('Ajustes › Control remoto (Telegram y WhatsApp) es una tarjeta corta que enlaza y conserva su entrada del índice', () => {
    const tarjeta = leer('componentes', 'SeccionTelegram.vue');
    expect(tarjeta).toMatch(/name: 'telegram'/);
    expect(tarjeta.split('\n').length).toBeLessThan(140);
    expect(leer('componentes', 'SeccionAvisos.vue')).toMatch(/id="ajustes-telegram"/);
  });

  it('«Comandos y permisos» y «Seguridad (PIN)» ya son pestañas de verdad (P9b)', () => {
    expect(VISTA).not.toMatch(/disabled/);
    expect(VISTA).not.toContain('proximamente');
    expect(VISTA).toContain('<PestanaComandos');
    expect(VISTA).toContain('<PestanaSeguridad');
  });

  it('Comandos: lista cerrada; las acciones solo se activan con PIN y vía configurarAcciones', () => {
    const c = PESTANAS[4]!;
    for (const o of ['/estado', '/servicios', '/disco', '/eventos', '/ayuda', '/recuperar_pin']) {
      expect(c).toContain(`'${o}'`);
    }
    for (const o of ['/encender', '/apagar', '/reiniciar', '/detener_proceso'])
      expect(c).toContain(o);
    expect(c).toMatch(/:disabled="ocupado \|\| !seg\.pin"/);
    expect(c).toContain('api().telegram.configurarAcciones');
  });

  it('Seguridad: el PIN va en campos de contraseña de solo dígitos y nunca se guarda en la ventana', () => {
    const s = PESTANAS[5]!;
    expect(
      (s.match(/v-model:value="(?:nuevo|repetir|actual|olvNuevo|olvRepetir|autPin)"/g) ?? [])
        .length,
    ).toBe((s.match(/type="password"/g) ?? []).length);
    expect(s).toContain(':allow-input="SOLO_DIGITOS"');
    expect(s).not.toMatch(/localStorage|sessionStorage/);
    // Los campos se vacían siempre al terminar, salga bien o mal.
    expect(s).toMatch(/finally \{[\s\S]*?limpiarPin\(\)/);
    // Restablecer, quitar el correo y vincular uno nuevo pasan por un diálogo con `true`.
    expect(s).toMatch(/restablecerPin\(datos, true\)/);
    expect(s).toMatch(/quitarCorreo\(aut, true\)/);
    expect(s).toMatch(/solicitarVinculoCorreo\(dir, prov, aut, true\)/);
  });
});

describe('pantalla Telegram: seguridad de la interfaz', () => {
  it('no hay v-html ni Node en ninguna pestaña: lo de Telegram se pinta como texto', () => {
    for (const f of [...PESTANAS, VISTA]) {
      expect(f).not.toMatch(/v-html|innerHTML/);
      expect(f).not.toMatch(/from 'node:|require\(|process\./);
    }
  });

  it('Recibido y Enviado se distinguen por icono y por color con tokens del tema', () => {
    const c = PESTANAS[1]!;
    expect(c).toMatch(/ArrowDownCircleOutline/);
    expect(c).toMatch(/ArrowUpCircleOutline/);
    expect(c).toMatch(/--tono: var\(--texto-enlace\)/);
    expect(c).toMatch(/--tono: var\(--texto-ok\)/);
    expect(c).toContain('t.verComoChat');
    // Q9: como en Telegram: lo propio (recibido por el bot) a la derecha; el bot, a la izquierda
    // con el lobo; la hora y el doble check dentro de la burbuja; separadores por día.
    expect(c).toMatch(/\.fila-chat\.recibido \{\s*justify-content: flex-end;/);
    expect(c).toMatch(/v-if="f\.r\.sentido === 'enviado'" class="avatar"/);
    expect(c).toMatch(/<LoboCabeza/);
    expect(c).toMatch(/class="hora"/);
    expect(c).toMatch(/CheckmarkDoneOutline/);
    expect(c).toMatch(/class="separador"/);
    // Las notas de voz: forma decorativa (el audio no se guarda) y transcripción plegable.
    expect(c).toMatch(
      /<details v-if="f\.r\.voz !== undefined && f\.r\.texto" class="transcripcion">/,
    );
    expect(c).not.toMatch(/<audio/);
  });

  it('el texto de una burbuja toma su dirección del propio texto (árabe, hebreo)', () => {
    expect(PESTANAS[1]!).toMatch(/<span class="cuerpo" dir="auto">/);
  });

  it('el modelo exacto, la nota de la nube y la sugerencia por lentitud están en la pestaña Modelo', () => {
    const m = PESTANAS[2]!;
    expect(m).toContain('SelectorModeloIa');
    expect(m).toMatch(/t\.nube\.replace\('\{proveedor\}'/);
    expect(m).toMatch(/LIMITE_LENTO_MS = 20_000/);
    expect(m).toMatch(/ultima\.value\.local && ultima\.value\.duracionMs > LIMITE_LENTO_MS/);
  });

  it('los botones de una misma fila comparten variante', () => {
    const e = PESTANAS[3]!;
    const fila = e.slice(e.indexOf('<div class="acciones">'), e.indexOf('</header>'));
    const botones = fila.match(/<NButton[^>]*>/g) ?? [];
    expect(botones.length).toBeGreaterThan(1);
    expect(new Set(botones.map((b) => /\bghost\b/.test(b))).size).toBe(1);
  });

  it('usa .wc-tarjeta-tema en todas las tarjetas de la pantalla', () => {
    for (const f of PESTANAS) expect(f).toMatch(/class="wc-tarjeta-tema/);
  });
});

describe('selector de modelo: muestra el modelo EXACTO', () => {
  const estado = {
    local: { disponible: true, modelo: 'qwen2.5-coder:7b' },
    locales: [{ motor: 'ollama', modelo: 'qwen2.5-coder:7b', embedding: false, puerto: 11434 }],
    ollama: 'encendido',
    lmstudio: 'desconocido',
    proveedores: [{ id: 'openai', nombre: 'OpenAI', modelo: 'gpt-4o-mini', sale: true }],
  } as unknown as Parameters<typeof usoDelModelo>[1];

  it('automático → «Ollama · qwen2.5-coder:7b»; proveedor → su nombre, su modelo y «nube»', () => {
    expect(usoDelModelo({ tipo: 'auto' }, estado).usando).toEqual({
      nombre: 'Ollama',
      modelo: 'qwen2.5-coder:7b',
      local: true,
    });
    expect(usoDelModelo({ tipo: 'proveedor', id: 'openai' }, estado).usando).toEqual({
      nombre: 'OpenAI',
      modelo: 'gpt-4o-mini',
      local: false,
    });
  });
});

describe('textos de la pantalla Telegram en los 16 idiomas', () => {
  const base = hojas(diccionarios['es'].telegramPantalla as unknown as Hoja);

  it('todos tienen las mismas claves y marcadores que el español, sin vacíos', () => {
    expect(Object.keys(base).length).toBe(188);
    for (const id of IDIOMAS) {
      const t = hojas(
        (diccionarios as unknown as Record<string, { telegramPantalla: Hoja }>)[id]!
          .telegramPantalla,
      );
      expect(Object.keys(t).sort(), id).toEqual(Object.keys(base).sort());
      for (const [k, v] of Object.entries(t)) {
        expect(v.trim(), `${id}.${k}`).not.toBe('');
        expect(marcas(v), `${id}.${k}`).toEqual(marcas(base[k]!));
      }
      expect(
        (diccionarios as unknown as Record<string, { nav: { telegram: string } }>)[
          id
        ]!.nav.telegram.trim(),
        id,
      ).not.toBe('');
    }
  });

  it('la nota de la nube nombra al proveedor en todos los idiomas', () => {
    for (const id of IDIOMAS) {
      const t = (
        diccionarios as unknown as Record<
          string,
          { telegramPantalla: { modelo: { nube: string } } }
        >
      )[id]!.telegramPantalla.modelo.nube;
      expect(t, id).toContain('{proveedor}');
    }
  });
});
