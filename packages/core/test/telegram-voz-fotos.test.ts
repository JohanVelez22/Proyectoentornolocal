import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { ErrorWolf } from '../src/errores';
import { jpegPrueba } from './imagenesPrueba';
import { hasta, TelegramFalso, TOKEN_PRUEBA } from './telegram-falso';
import { carpeta, montar, usarCarpetaTemporal, vinculado, type Montaje } from './telegram-montaje';

usarCarpetaTemporal();

const OGG = new Uint8Array(Buffer.from('OggS\0\x02 nota de voz opus de prueba', 'latin1'));
const JPEG = new Uint8Array(jpegPrueba(800, 600));
const textos = (m: Montaje): string[] => m.tg.enviados().map((e) => e.texto);

describe('Telegram G4: notas de voz', () => {
  it('descarga la nota del host oficial por HTTPS, la transcribe y responde a lo entendido', async () => {
    const recibidas: Uint8Array[] = [];
    const m = montar({
      transcribir: async (audio) => {
        recibidas.push(audio);
        return '¿cómo creo una base?';
      },
    });
    await vinculado(m);
    m.tg.notaDeVoz(55, OGG);
    await hasta(() => textos(m).includes('respuesta de Zen-Pas'));
    expect(textos(m)).toContain('ESCUCHADO ¿cómo creo una base?');
    expect(m.asistente.preguntas.at(-1)).toMatchObject({ pregunta: '¿cómo creo una base?' });
    expect(Buffer.from(recibidas[0]!)).toEqual(Buffer.from(OGG));
    const descarga = m.tg.llamadas.find((l) => l.metodo === 'descarga')!;
    expect(new URL(descarga.url)).toMatchObject({ protocol: 'https:', host: 'api.telegram.org' });
    // El registro local guarda lo transcrito con la duración de la nota, nunca el audio ni el token.
    await m.svc.detener();
    const registro = await readFile(path.join(carpeta, 'run', 'telegram-registro.json'), 'utf8');
    expect(m.svc.registro().find((r) => r.voz !== undefined)).toMatchObject({
      sentido: 'recibido',
      texto: '¿cómo creo una base?',
      voz: 3,
    });
    expect(registro).not.toContain(TOKEN_PRUEBA);
    expect(registro).not.toContain('OggS');
  });

  it('sin vía de dictado responde el motivo y no descarga nada', async () => {
    const m = montar();
    await vinculado(m);
    m.tg.notaDeVoz(55, OGG);
    await hasta(() => textos(m).includes('SIN_DICTADO'));
    expect(m.tg.llamadas.some((l) => l.metodo === 'getFile' || l.metodo === 'descarga')).toBe(
      false,
    );
    await m.svc.detener();
  });

  it('una nota demasiado larga no se descarga', async () => {
    const m = montar({ transcribir: async () => 'x' });
    await vinculado(m);
    m.tg.notaDeVoz(55, OGG, { duracion: 301 });
    await hasta(() => textos(m).includes('NOTA_LARGA 300'));
    expect(m.tg.llamadas.some((l) => l.metodo === 'descarga')).toBe(false);
    await m.svc.detener();
  });

  it('sin whisper.cpp o sin modelo dice cómo instalarlos en la app', async () => {
    const m = montar({
      transcribir: async () => {
        throw new ErrorWolf('herramientas.transcripcion_sin_modelo', 'no');
      },
    });
    await vinculado(m);
    m.tg.notaDeVoz(55, OGG);
    await hasta(() => textos(m).includes('SIN_TRANSCRIPCION_LOCAL'));

    expect(m.asistente.preguntas).toHaveLength(0);
    await m.svc.detener();
  });

  it('las notas de un chat no aprobado se ignoran sin descargar', async () => {
    let llamadas = 0;
    const m = montar({
      transcribir: async () => {
        llamadas++;
        return 'x';
      },
    });
    await vinculado(m);
    const id = m.tg.notaDeVoz(99, OGG);
    await hasta(() => m.tg.offsets().some((o) => o > id));
    expect(llamadas).toBe(0);
    expect(m.tg.llamadas.some((l) => l.metodo === 'getFile')).toBe(false);
    await m.svc.detener();
  });
});

describe('Telegram B6: la aceptación de la nube se comprueba al preguntar, no al recibir', () => {
  /** Nube aceptada para «openai»; el asistente falso exige la aceptación como el real. */
  async function conNube(extra: Parameters<typeof montar>[0] = {}): Promise<Montaje> {
    const m = montar(extra);
    m.asistente.nube = true;
    await vinculado(m);
    await m.svc.configurar({ proveedorIa: 'openai', nubeAceptada: true });
    return m;
  }

  const cambios: [string, (m: Montaje) => Promise<void>][] = [
    // Cambia de proveedor y acepta el aviso del nuevo: la aceptación capturada era para el otro.
    [
      'cambia de proveedor',
      async (m) => {
        await m.svc.configurar({ proveedorIa: 'anthropic' });
        await m.svc.configurar({ nubeAceptada: true });
      },
    ],
    ['retira la aceptación', (m) => m.svc.configurar({ nubeAceptada: false })],
  ];

  for (const [nombre, cambiar] of cambios) {
    it(`nota de voz: si ${nombre} mientras se transcribe, la pregunta no sale confirmada`, async () => {
      let soltar!: () => void;
      let enCurso = false;
      const m = await conNube({
        transcribir: async () => {
          enCurso = true;
          await new Promise<void>((r) => (soltar = r));
          return '¿cómo creo una base?';
        },
      });
      m.tg.notaDeVoz(55, OGG);
      await hasta(() => enCurso);
      await cambiar(m);
      soltar();
      await hasta(() => textos(m).includes('NUBE_EN_APP'));
      expect(textos(m)).not.toContain('respuesta de Zen-Pas');
      expect(m.asistente.preguntas.every((p) => !p.confirmadoNube)).toBe(true);
      await m.svc.detener();
    });

    it(`foto: si ${nombre} mientras se descarga, la pregunta no sale confirmada`, async () => {
      let soltar!: () => void;
      let enCurso = false;
      const tg = new TelegramFalso();
      const m = montar(
        {
          fetch: async (url, init) => {
            if (url.includes('/file/bot')) {
              enCurso = true;
              await new Promise<void>((r) => (soltar = r));
            }
            return tg.fetch(url, init);
          },
        },
        tg,
      );
      m.asistente.nube = true;
      await vinculado(m);
      await m.svc.configurar({ proveedorIa: 'openai', nubeAceptada: true });
      m.tg.foto(55, JPEG, '¿qué error es este?');
      await hasta(() => enCurso);
      await cambiar(m);
      soltar();
      await hasta(() => textos(m).includes('NUBE_EN_APP'));
      expect(textos(m)).not.toContain('respuesta de Zen-Pas');
      expect(m.asistente.preguntas.every((p) => !p.confirmadoNube)).toBe(true);
      await m.svc.detener();
    });
  }

  it('sin cambios en vuelo, la nota con la nube aceptada sí llega confirmada', async () => {
    const m = await conNube({ transcribir: async () => '¿cómo creo una base?' });
    m.tg.notaDeVoz(55, OGG);
    await hasta(() => textos(m).includes('respuesta de Zen-Pas'));
    expect(m.asistente.preguntas.at(-1)).toMatchObject({
      proveedorId: 'openai',
      confirmadoNube: true,
    });
    await m.svc.detener();
  });
});

describe('Telegram G4: fotos', () => {
  it('envía la foto (comprobada por su firma) a Zen-Pas con su leyenda', async () => {
    const m = montar();
    await vinculado(m);
    m.tg.foto(55, JPEG, '¿qué error es este?');
    await hasta(() => textos(m).includes('respuesta de Zen-Pas'));
    expect(m.asistente.preguntas.at(-1)).toMatchObject({
      pregunta: '¿qué error es este?',
      imagenes: 1,
    });
    await m.svc.detener();
  });

  it('sin leyenda usa la pregunta por defecto; sin visión responde el motivo', async () => {
    const m = montar();
    m.asistente.responder = () => Promise.reject(new ErrorWolf('chat.sin_vision', 'no'));
    await vinculado(m);
    m.tg.foto(55, JPEG);
    await hasta(() => textos(m).includes('SIN_VISION'));
    expect(m.asistente.preguntas.at(-1)).toMatchObject({ pregunta: 'PREGUNTA_FOTO' });
    await m.svc.detener();
  });

  it('un archivo que no es una imagen no llega al modelo', async () => {
    const m = montar();
    await vinculado(m);
    m.tg.foto(55, OGG);
    await hasta(() => textos(m).includes('FOTO_INVALIDA'));
    expect(m.asistente.preguntas).toHaveLength(0);
    await m.svc.detener();
  });
});
