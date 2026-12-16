import { describe, expect, it } from 'vitest';
import {
  conversacionConDocumentos,
  respuestaChatConDocumentos,
  respuestaLoboSinNube,
} from '../src/renderer/utilidades/lecturaNubeDocumentos';

/** Revisión de seguridad: lo que pudo salir de documentos sin confirmar no va a la voz de la nube. */
const doc = [{ nombre: 'informe.pdf' }];

describe('Chat', () => {
  const mensajes = [
    { id: 'm-1', documentos: [] },
    { id: 'm-2' },
    { id: 'm-3', documentos: doc },
    { id: 'm-4' },
  ];
  it('una respuesta anterior a los documentos se puede leer con la nube; las de después, no', () => {
    expect(respuestaChatConDocumentos(mensajes, 'm-2')).toBe(false);
    expect(respuestaChatConDocumentos(mensajes, 'm-4')).toBe(true);
    expect(respuestaChatConDocumentos([{ id: 'm-1' }], 'm-1')).toBe(false);
  });
});

describe('Zen-Pas', () => {
  const base = [
    { id: 1, rol: 'usuario' },
    { id: 2, rol: 'lobo', via: { local: true } },
    { id: 3, rol: 'usuario', documentos: doc },
    { id: 4, rol: 'lobo', via: { local: true } },
    { id: 5, rol: 'lobo', via: { local: false } },
    { id: 6, rol: 'lobo', fija: 'gracias' },
    { id: 7, rol: 'lobo' },
  ];
  it('una respuesta local (o sin vía) tras documentos se lee con la voz local', () => {
    expect(respuestaLoboSinNube(base, 2)).toBe(false);
    expect(respuestaLoboSinNube(base, 4)).toBe(true);
    expect(respuestaLoboSinNube(base, 7)).toBe(true);
  });
  it('una de la nube (los documentos se confirmaron) o una fija, no', () => {
    expect(respuestaLoboSinNube(base, 5)).toBe(false);
    expect(respuestaLoboSinNube(base, 6)).toBe(false);
  });
});

describe('modo «Hablar»', () => {
  it('cuentan los documentos de la conversación y los que esperan a enviarse', () => {
    expect(conversacionConDocumentos([{}, { documentos: [] }], 0)).toBe(false);
    expect(conversacionConDocumentos([{}], 1)).toBe(true);
    expect(conversacionConDocumentos([{ documentos: doc }], 0)).toBe(true);
  });
});
