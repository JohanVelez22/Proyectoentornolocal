/**
 * Cabeceras mínimas de imagen para las pruebas (G4): la firma y las medidas en su sitio, sin
 * píxeles de verdad (nada se decodifica en el núcleo).
 */
export function pngPrueba(ancho = 32, alto = 32): Buffer {
  const ihdr = Buffer.alloc(25);
  ihdr.writeUInt32BE(13, 0);
  ihdr.write('IHDR', 4, 'latin1');
  ihdr.writeUInt32BE(ancho, 8);
  ihdr.writeUInt32BE(alto, 12);
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), ihdr]);
}

export function jpegPrueba(ancho = 32, alto = 32): Buffer {
  const sof = Buffer.from([0xff, 0xc0, 0, 11, 8, 0, 0, 0, 0, 1, 1, 0x11, 0]);
  sof.writeUInt16BE(alto, 5);
  sof.writeUInt16BE(ancho, 7);
  return Buffer.concat([
    Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 16]),
    Buffer.from('JFIF\0', 'latin1'),
    Buffer.alloc(9),
    sof,
    Buffer.from([0xff, 0xd9]),
  ]);
}

export function webpPrueba(ancho = 32, alto = 32): Buffer {
  const b = Buffer.alloc(30);
  b.write('RIFF', 0, 'latin1');
  b.writeUInt32LE(22, 4);
  b.write('WEBPVP8X', 8, 'latin1');
  b.writeUInt32LE(10, 16);
  b.writeUIntLE(ancho - 1, 24, 3);
  b.writeUIntLE(alto - 1, 27, 3);
  return b;
}

export function gifPrueba(ancho = 32, alto = 32): Buffer {
  const b = Buffer.alloc(13);
  b.write('GIF89a', 0, 'latin1');
  b.writeUInt16LE(ancho, 6);
  b.writeUInt16LE(alto, 8);
  return b;
}
