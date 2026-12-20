import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createPinia, setActivePinia } from 'pinia';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { EstadoTelegram } from '@pel/core';
import type { ApiEntorno } from '../src/shared/api';
import { diccionarios } from '../src/renderer/i18n';
import { useTelegram } from '../src/renderer/stores/telegram';

const RENDERER = join(__dirname, '..', 'src', 'renderer');
const leer = (...r: string[]): string => readFileSync(join(RENDERER, ...r), 'utf8');
const TARJETA = leer('componentes', 'telegram', 'PestanaConexion.vue');
const MODELO = leer('componentes', 'telegram', 'PestanaModelo.vue');
const BLOQUEO = leer('composables', 'useBloqueoTelegram.ts');
const MARCO = leer('componentes', 'Marco.vue');

function estado(extra: Partial<EstadoTelegram> = {}): EstadoTelegram {
  return {
    activo: true,
    token: { configurada: true, final: '1234' },
    bot: { usuario: 'mi_bot', nombre: 'Mi bot' },
    conexion: 'conectado',
    codigoError: null,
    chat: null,
    pendientes: [],
    avisos: {} as EstadoTelegram['avisos'],
    proveedorIa: null,
    modeloLocal: null,
    ultimaRespuesta: null,
    limiteMinuto: 30,
    nubeAceptada: false,
    ignorados: 0,
    ultimoIgnorado: null,
    webhook: false,
    respuestaVoz: 'voz',
    vozRespuesta: null,
    seguridad: {
      pin: false,
      acciones: {
        encender: false,
        apagar: false,
        reiniciar: false,
        detener_proceso: false,
        git: false,
        captura: false,
        tunel: false,
        agenda: false,
      },
      restantes: 5,
      bloqueadoHasta: null,
      proximoBloqueoMin: 15,
      correo: null,
      codigoPendiente: null,
      solicitudesRestantes: 3,
      codigoRecuperacion: false,
      espera: null,
    },
    ...extra,
  };
}

describe('store de Telegram: el indicador junto a la campana', () => {
  type Oyente = (d: unknown) => void;
  let oyentes: Map<string, Set<Oyente>>;
  let actual: EstadoTelegram;

  beforeEach(() => {
    setActivePinia(createPinia());
    oyentes = new Map();
    actual = estado({ token: { configurada: false, final: null }, conexion: 'desconectado' });
    const api = {
      telegram: { estado: vi.fn(async () => actual) },
      on: vi.fn((n: string, f: Oyente) => {
        const s = oyentes.get(n) ?? new Set<Oyente>();
        s.add(f);
        oyentes.set(n, s);
        return () => void s.delete(f);
      }),
    };
    vi.stubGlobal('window', { entorno: api as unknown as ApiEntorno });
  });
  afterEach(() => vi.unstubAllGlobals());

  const emitir = (e: EstadoTelegram): void => oyentes.get('telegram:estado')?.forEach((f) => f(e));

  it('sin token es «sin configurar»; con token, la conexión del núcleo', async () => {
    const s = useTelegram();
    s.iniciar();
    await vi.waitFor(() => expect(s.estado).not.toBeNull());
    expect(s.indicador).toBe('sin_configurar');
    emitir(estado({ conexion: 'conectado' }));
    expect(s.indicador).toBe('conectado');
    emitir(estado({ conexion: 'error', codigoError: 'telegram.sin_red' }));
    expect(s.indicador).toBe('error');
    emitir(estado({ conexion: 'desconectado', activo: false }));
    expect(s.indicador).toBe('desconectado');
  });

  it('una sola suscripción aunque se inicie dos veces; detener la quita', () => {
    const s = useTelegram();
    s.iniciar();
    s.iniciar();
    expect(oyentes.get('telegram:estado')!.size).toBe(1);
    s.detener();
    expect(oyentes.get('telegram:estado')!.size).toBe(0);
  });
});

describe('tarjeta de Telegram (código)', () => {
  it('sin icono en la barra superior: se llega por el menú y la vista aplica el foco', () => {
    expect(MARCO).not.toMatch(/<IndicadorTelegram/);
    expect(TARJETA).toMatch(/data-foco="telegram"/);
    expect(leer('vistas', 'Telegram.vue')).toMatch(/useFoco\(\)/);
  });

  it('quitar el icono no quita el aviso de acciones bloqueadas por PIN incorrectos', () => {
    expect(MARCO).toMatch(/useBloqueoTelegram\(\)/);
    expect(BLOQUEO).toMatch(/telegram\.bloqueadoHasta/);
    expect(BLOQUEO).toMatch(/notification\.error/);
  });

  it('el token se pega en un campo enmascarado y la ventana nunca lo lee de vuelta', () => {
    expect(TARJETA).toMatch(/type="password"/);
    expect(TARJETA).toMatch(/autocomplete="off"/);
    // Solo se muestran los cuatro últimos caracteres que da el núcleo.
    expect(TARJETA).toMatch(/••••\{\{ final \}\}/);
    expect(TARJETA).not.toMatch(/localStorage|sessionStorage|console\./);
    // Tras guardar, el campo se vacía.
    expect(TARJETA).toMatch(/token\.value = ''/);
    expect(TARJETA).not.toMatch(/secretos|leerToken/);
  });

  it('guardar valida el formato en la ventana antes de llamar al núcleo', () => {
    expect(TARJETA).toMatch(/FORMATO_TOKEN = \/\^\\d\{5,15\}:\[A-Za-z0-9_-\]\{30,60\}\$\//);
    expect(TARJETA).toMatch(/if \(formatoMal\.value \|\| tokenLimpio\.value === ''\) return/);
    expect(TARJETA).toMatch(/:disabled="ocupado \|\| tokenLimpio === '' \|\| formatoMal"/);
  });

  it('aprobar, desvincular y quitar el token solo salen de un diálogo de confirmación', () => {
    for (const llamada of [
      /aprobarChat\(p\.id, true\)/,
      /desvincular\(true\)/,
      /borrarToken\(\)/,
      /quitarWebhook\(true\)/,
    ]) {
      expect(TARJETA).toMatch(llamada);
    }
    // Cada una está dentro de `onPositiveClick` de un `dialog.warning`.
    expect(TARJETA.match(/dialog\.warning\(/g)).toHaveLength(4);
    expect(TARJETA.match(/onPositiveClick/g)).toHaveLength(4);
    // Los botones solo abren el diálogo.
    expect(TARJETA).toMatch(/@click="aprobar\(p\)"/);
    expect(TARJETA).toMatch(/@click="desvincular"/);
    expect(TARJETA).toMatch(/@click="quitarToken"/);
    expect(TARJETA).toMatch(/@click="quitarWebhook"/);
  });

  it('el nombre de Telegram se inserta en una sola pasada y @usuario e id van destacados antes', () => {
    expect(TARJETA).not.toMatch(/\.replace\('\{(nombre|id)\}'/);
    expect(TARJETA.match(/rellenarIdentidad\(/g)!.length).toBeGreaterThanOrEqual(2);
    // la línea con @usuario e id precede al texto que lleva el nombre
    expect(TARJETA.indexOf('· id ${p.id}')).toBeGreaterThan(-1);
    expect(TARJETA.indexOf('· id ${p.id}')).toBeLessThan(
      TARJETA.indexOf('rellenarIdentidad(t.aprobarTexto'),
    );
  });

  it('el aviso de nube se muestra al elegir un modelo que sale del equipo', () => {
    expect(MODELO).toMatch(/v-if="saleDelEquipo"/);
    expect(MODELO).toMatch(/t\.nube\.replace\('\{proveedor\}'/);
  });

  it('ni la tarjeta ni el indicador usan Node ni el token', () => {
    for (const f of [TARJETA, BLOQUEO, leer('stores', 'telegram.ts')]) {
      expect(f).not.toMatch(/from 'node:|require\(|process\./);
    }
  });
});

describe('textos de la tarjeta en los 16 idiomas', () => {
  const principales = [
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
  const marcas = (t: string): string[] => (t.match(/\{\w+\}/g) ?? []).sort();

  it('todos tienen las mismas claves y los mismos marcadores que el español', () => {
    const base = diccionarios['es'].ajustes.telegram as Record<string, string>;
    expect(Object.keys(base).length).toBeGreaterThan(50);
    for (const id of principales) {
      const t = (diccionarios as Record<string, { ajustes: { telegram: Record<string, string> } }>)[
        id
      ]!.ajustes.telegram;
      expect(Object.keys(t).sort(), id).toEqual(Object.keys(base).sort());
      for (const [k, v] of Object.entries(t)) {
        expect(typeof v, `${id}.${k}`).toBe('string');
        expect(v.trim(), `${id}.${k}`).not.toBe('');
        expect(marcas(v), `${id}.${k}`).toEqual(marcas(base[k]!));
      }
    }
  });

  it('los pasos nombran @BotFather y /newbot en todos los idiomas', () => {
    for (const id of principales) {
      const t = (diccionarios as Record<string, { ajustes: { telegram: Record<string, string> } }>)[
        id
      ]!.ajustes.telegram;
      expect(t['paso1'], id).toContain('@BotFather');
      expect(t['paso1'], id).toContain('/newbot');
    }
  });
});
