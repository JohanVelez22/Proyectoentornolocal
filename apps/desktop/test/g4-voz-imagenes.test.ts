import { describe, expect, it } from 'vitest';
import { configVozIpc, peticionDictado, peticionLobo } from '../src/main/validacion';
import {
  elegirVoz,
  textoParaLeer,
  trocearLectura,
  vocesDelIdioma,
} from '../src/renderer/utilidades/lecturaVoz';

const PNG64 = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0]).toString('base64');

describe('G4 · IPC de Zen-Pas con imágenes', () => {
  const base = { id: 'abcdef12', pregunta: '¿qué es?', proveedorId: null, idioma: 'es' };

  it('acepta hasta 4 imágenes con claves cerradas y tipo de la lista', () => {
    const p = peticionLobo({ ...base, imagenes: [{ tipo: 'image/png', base64: PNG64 }] });
    expect(p.imagenes).toEqual([{ tipo: 'image/png', base64: PNG64 }]);
    expect(peticionLobo(base).imagenes).toBeUndefined();
  });

  it('rechaza de más, tipos fuera de la lista, claves extra y base64 desmedido', () => {
    const img = { tipo: 'image/png', base64: PNG64 };
    const malas: unknown[] = [
      Array.from({ length: 5 }, () => img),
      [{ tipo: 'image/svg+xml', base64: PNG64 }],
      [{ tipo: 'image/gif', base64: PNG64 }],
      [{ ...img, ruta: 'C:/x.png' }],
      [{ tipo: 'image/png', base64: 'A'.repeat(8 * 1024 * 1024) }],
      [{ tipo: 'image/png', base64: '' }],
      'no es una lista',
    ];
    for (const imagenes of malas) {
      expect(() => peticionLobo({ ...base, imagenes })).toThrow(
        expect.objectContaining({ codigo: 'lobo.argumento_invalido' }),
      );
    }
  });
});

describe('G4 · IPC del dictado', () => {
  const wav = new Uint8Array(1000);

  it('el audio es un Uint8Array acotado; origen e idioma de listas cerradas', () => {
    expect(peticionDictado({ audio: wav, origen: 'zenpas', idioma: 'es' })).toEqual({
      audio: wav,
      origen: 'zenpas',
      idioma: 'es',
    });
    const malas: unknown[] = [
      { audio: new Uint8Array(9 * 1024 * 1024), origen: 'chat', idioma: 'es' },
      { audio: new Uint8Array(0), origen: 'chat', idioma: 'es' },
      { audio: Array.from(wav), origen: 'chat', idioma: 'es' },
      { audio: wav, origen: 'telegram', idioma: 'es' },
      { audio: wav, origen: 'chat', idioma: 'español' },
      { audio: wav, origen: 'chat', idioma: 'es', ruta: 'C:/a.wav' },
      null,
    ];
    for (const m of malas) {
      expect(() => peticionDictado(m)).toThrow(
        expect.objectContaining({ codigo: 'voz.argumento_invalido' }),
      );
    }
  });

  it('la configuración solo lleva sus cinco claves, sin claves de API', () => {
    expect(configVozIpc({ via: 'local', modeloLocal: null, idioma: 'app' })).toEqual({
      via: 'local',
      modeloLocal: null,
      idioma: 'app',
    });
    expect(() => configVozIpc({ via: 'proveedor', clave: 'sk-x' })).toThrow(
      expect.objectContaining({ codigo: 'voz.argumento_invalido' }),
    );
    expect(() => configVozIpc({ via: 42 })).toThrow(
      expect.objectContaining({ codigo: 'voz.argumento_invalido' }),
    );
  });
});

describe('G4 · lectura en voz alta', () => {
  it('no lee los bloques de código: los nombra', () => {
    const md = [
      '## Cómo arrancar',
      '',
      'Ejecute **esto** en la `terminal`:',
      '',
      '```bash',
      'npm run dev',
      'echo "secreto"',
      '```',
      '',
      '- Primero, [abra el panel](https://x.test).',
      '- Después, pulse «Iniciar». [[ir:servicios]]',
    ].join('\n');
    const t = textoParaLeer(md, 'Bloque de código');
    expect(t).toContain('Bloque de código.');
    expect(t).not.toContain('npm run dev');
    expect(t).not.toContain('secreto');
    expect(t).not.toContain('**');
    expect(t).not.toContain('https://');
    expect(t).not.toContain('[[ir:');
    expect(t).toContain('Ejecute esto en la terminal');
    expect(t).toContain('abra el panel');
  });

  it('un bloque sin cerrar tampoco se lee', () => {
    expect(textoParaLeer('Hola\n\n~~~\ncódigo a medias', 'Bloque')).toBe('Hola. Bloque.');
  });

  it('trocea por frases sin pasar del tope', () => {
    const largo = 'Una frase corta. '.repeat(40) + 'x'.repeat(500);
    const trozos = trocearLectura(largo, 200);
    expect(trozos.length).toBeGreaterThan(3);
    for (const t of trozos) expect(t.length).toBeLessThanOrEqual(201);
    expect(trozos.join(' ').replace(/\s+/g, '')).toBe(largo.replace(/\s+/g, ''));
  });

  it('elige la voz del idioma de la app: la guardada si sigue, si no la local por omisión', () => {
    const voces = [
      { name: 'Microsoft David', lang: 'en-US', localService: true, default: true },
      { name: 'Microsoft Helena', lang: 'es-ES', localService: true, default: false },
      { name: 'Microsoft Sabina', lang: 'es-MX', localService: true, default: false },
      { name: 'Google español', lang: 'es-ES', localService: false, default: false },
    ];
    expect(vocesDelIdioma(voces, 'es').map((v) => v.name)).toEqual([
      'Microsoft Helena',
      'Microsoft Sabina',
      'Google español',
    ]);
    expect(elegirVoz(voces, 'es', 'Microsoft Sabina')?.name).toBe('Microsoft Sabina');
    expect(elegirVoz(voces, 'es', 'Microsoft David')?.name).toBe('Microsoft Helena');
    expect(elegirVoz(voces, 'es', null)?.name).toBe('Microsoft Helena');
    expect(elegirVoz(voces, 'ja', null)).toBeNull();
  });
});
