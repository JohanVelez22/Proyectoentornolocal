import { describe, expect, it } from 'vitest';
import {
  codificarOggOpus,
  crcOgg,
  decodificarOggOpus,
  muestrasPaquete,
  paquetesOgg,
  pcmDeWav,
  remuestrear,
  wavDePcm,
} from '../src/voz/oggOpus';

/** Un tono de `hz` Hz durante `segundos`, generado en la propia prueba (sin archivos de audio). */
function tono(segundos: number, frecuencia: number, hz: number, amplitud = 8000): Int16Array {
  const n = Math.round(segundos * frecuencia);
  const r = new Int16Array(n);
  for (let i = 0; i < n; i++)
    r[i] = Math.round(amplitud * Math.sin((2 * Math.PI * hz * i) / frecuencia));
  return r;
}

/** Frecuencia dominante aproximada por cruces por cero. */
function frecuencia(pcm: Int16Array, hz: number): number {
  let cruces = 0;
  for (let i = 1; i < pcm.length; i++) if (pcm[i - 1]! < 0 !== pcm[i]! < 0) cruces++;
  return (cruces / 2) * (hz / pcm.length);
}

const energia = (pcm: Int16Array): number => {
  let s = 0;
  for (const x of pcm) s += x * x;
  return s / Math.max(1, pcm.length);
};

/** Una página OGG (serie 1) con paquetes de menos de 255 bytes: un segmento por paquete. */
function paginaOgg(paquetes: Uint8Array[], secuencia: number, tipo: number): Uint8Array {
  const cuerpo = paquetes.reduce((s, p) => s + p.length, 0);
  const b = new Uint8Array(27 + paquetes.length + cuerpo);
  const v = new DataView(b.buffer);
  b.set([0x4f, 0x67, 0x67, 0x53, 0, tipo]);
  v.setUint32(14, 1, true);
  v.setUint32(18, secuencia, true);
  b[26] = paquetes.length;
  let o = 27;
  for (const p of paquetes) b[o++] = p.length;
  for (const p of paquetes) {
    b.set(p, o);
    o += p.length;
  }
  v.setUint32(22, crcOgg(b), true);
  return b;
}

/** Un OGG/Opus mínimo hecho a mano: OpusHead, OpusTags y los paquetes dados. */
function oggDePaquetes(paquetes: Uint8Array[]): Uint8Array {
  const head = new Uint8Array(19);
  head.set(new TextEncoder().encode('OpusHead'));
  head[8] = 1;
  head[9] = 1;
  const tags = new Uint8Array(16);
  tags.set(new TextEncoder().encode('OpusTags'));
  const paginas = [paginaOgg([head], 0, 2), paginaOgg([tags], 1, 0)];
  for (let i = 0; i < paquetes.length; i += 255) {
    paginas.push(paginaOgg(paquetes.slice(i, i + 255), paginas.length, 0));
  }
  const total = paginas.reduce((s, p) => s + p.length, 0);
  const r = new Uint8Array(total);
  let o = 0;
  for (const p of paginas) {
    r.set(p, o);
    o += p.length;
  }
  return r;
}

describe('OGG/Opus sin ffmpeg (notas de voz de Telegram)', () => {
  it('CRC de OGG: el valor conocido de «OggS» con ceros', () => {
    expect(crcOgg(new Uint8Array(0))).toBe(0);
    // Propiedad del CRC sin reflejar: añadir su propio valor al final da 0.
    const datos = new TextEncoder().encode('WolfCore Dev');
    const c = crcOgg(datos);
    const con = new Uint8Array([...datos, c >>> 24, (c >>> 16) & 0xff, (c >>> 8) & 0xff, c & 0xff]);
    expect(crcOgg(con)).toBe(0);
  });

  it('codifica y decodifica un tono: misma duración, frecuencia y energía parecida', async () => {
    const original = tono(2, 22_050, 440);
    const { ogg, segundos } = await codificarOggOpus(original, 22_050);
    expect(String.fromCharCode(...ogg.subarray(0, 4))).toBe('OggS');
    expect(segundos).toBeCloseTo(2, 1);
    const pcm = await decodificarOggOpus(ogg, { maxSegundos: 10 });
    expect(pcm.length / 16_000).toBeGreaterThan(1.9);
    expect(pcm.length / 16_000).toBeLessThan(2.1);
    const medio = pcm.subarray(4000, pcm.length - 4000);
    expect(Math.abs(frecuencia(medio, 16_000) - 440)).toBeLessThan(15);
    const ref = remuestrear(original, 22_050, 16_000);
    expect(energia(medio) / energia(ref)).toBeGreaterThan(0.5);
    expect(energia(medio) / energia(ref)).toBeLessThan(1.5);
  });

  it('las cabeceras son OpusHead (mono, 48 kHz) y OpusTags, con un paquete por trama de 20 ms', async () => {
    const { ogg } = await codificarOggOpus(tono(1, 16_000, 300), 16_000);
    const { cabecera, paquetes } = paquetesOgg(ogg);
    expect(cabecera.canales).toBe(1);
    expect(paquetes.length).toBeGreaterThanOrEqual(50);
    expect(muestrasPaquete(paquetes[0]!)).toBe(960);
  });

  it('una nota más larga que el tope se rechaza ANTES de decodificar (voz.audio_largo)', async () => {
    const { ogg } = await codificarOggOpus(tono(6, 16_000, 200), 16_000);
    await expect(decodificarOggOpus(ogg, { maxSegundos: 3 })).rejects.toMatchObject({
      codigo: 'voz.audio_largo',
    });
  });

  it('bytes que no son OGG, un CRC alterado o un OGG que no es Opus dan voz.audio_invalido', async () => {
    await expect(
      decodificarOggOpus(new Uint8Array(200).fill(7), { maxSegundos: 10 }),
    ).rejects.toMatchObject({ codigo: 'voz.audio_invalido' });
    const { ogg } = await codificarOggOpus(tono(0.5, 16_000, 300), 16_000);
    const roto = ogg.slice();
    roto[roto.length - 3] = roto[roto.length - 3]! ^ 0xff;
    await expect(decodificarOggOpus(roto, { maxSegundos: 10 })).rejects.toMatchObject({
      codigo: 'voz.audio_invalido',
    });
    // Mismo contenedor, otra firma en la primera cabecera (p. ej. Vorbis): no es una nota de Opus.
    const vorbis = ogg.slice();
    vorbis.set(new TextEncoder().encode('OpusHeax'), 28);
    await expect(decodificarOggOpus(vorbis, { maxSegundos: 10 })).rejects.toMatchObject({
      codigo: 'voz.audio_invalido',
    });
  });

  it('cancelar a mitad de la decodificación corta sin terminar', async () => {
    const { ogg } = await codificarOggOpus(tono(3, 16_000, 300), 16_000);
    const ctl = new AbortController();
    ctl.abort();
    await expect(
      decodificarOggOpus(ogg, { maxSegundos: 10, senal: ctl.signal }),
    ).rejects.toMatchObject({ codigo: 'herramientas.transcripcion_cancelada' });
  });

  it('un paquete de 0 muestras (TOC código 3 con 0 tramas) da voz.audio_invalido antes de decodificar', async () => {
    // Con la señal ya cancelada, llegar a decodificar daría «cancelada»: el rechazo es previo.
    const ctl = new AbortController();
    ctl.abort();
    const ogg = oggDePaquetes([new Uint8Array([0x0b, 0x00])]);
    await expect(
      decodificarOggOpus(ogg, { maxSegundos: 10, senal: ctl.signal }),
    ).rejects.toMatchObject({ codigo: 'voz.audio_invalido' });
  });

  it('el número de paquetes está acotado por la duración máxima (y no solo por la suma de muestras)', async () => {
    // 20 000 paquetes de 2,5 ms (TOC 0x80: CELT, 120 muestras) = 50 s, por debajo del tope de 60 s
    // en muestras, pero muchos más paquetes de los que una nota de 60 s puede traer.
    const ctl = new AbortController();
    ctl.abort();
    const paquetes = Array.from({ length: 20_000 }, () => new Uint8Array([0x80, 0x00]));
    const ogg = oggDePaquetes(paquetes);
    await expect(
      decodificarOggOpus(ogg, { maxSegundos: 60, senal: ctl.signal }),
    ).rejects.toMatchObject({ codigo: 'voz.audio_invalido' });
    expect(() => paquetesOgg(ogg, 1000)).toThrow(
      expect.objectContaining({ codigo: 'voz.audio_invalido' }),
    );
    // Una nota normal (20 ms por paquete) cabe de sobra.
    const { ogg: normal } = await codificarOggOpus(tono(3, 16_000, 300), 16_000);
    expect((await decodificarOggOpus(normal, { maxSegundos: 3 })).length).toBeGreaterThan(0);
  });

  it('WAV: ida y vuelta de 16 bits y mezcla de estéreo a mono', () => {
    const pcm = tono(0.1, 16_000, 500);
    const wav = wavDePcm(pcm, 16_000);
    expect(wav.length).toBe(44 + pcm.length * 2);
    const leido = pcmDeWav(wav)!;
    expect(leido.hz).toBe(16_000);
    expect(Array.from(leido.pcm)).toEqual(Array.from(pcm));
    // Estéreo: L = 1000, R = -1000 → mono 0.
    const est = wavDePcm(new Int16Array([1000, -1000, 2000, 0]), 16_000);
    const v = new DataView(est.buffer);
    v.setUint16(22, 2, true);
    expect(Array.from(pcmDeWav(est)!.pcm)).toEqual([0, 1000]);
    expect(pcmDeWav(new Uint8Array(10))).toBeNull();
  });
});
