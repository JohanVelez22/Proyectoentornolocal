import { describe, expect, it } from 'vitest';
import { EditorState } from '@codemirror/state';
import { ensureSyntaxTree } from '@codemirror/language';
import { classHighlighter, highlightTree } from '@lezer/highlight';
import {
  lenguajeIni,
  lenguajeLote,
  lenguajePowerShell,
  lenguajeShell,
} from '../src/renderer/utilidades/lenguajesSimples';

/**
 * Los lenguajes sencillos devuelven nombres de token que CodeMirror traduce a etiquetas. Un nombre
 * que es un modificador (como «function») rompe el resaltado con «Modifier function used at start
 * of tag»: aquí se resalta un ejemplo de cada lenguaje y no debe fallar ni quedar sin clases.
 */
const MUESTRAS = [
  [
    'PowerShell',
    lenguajePowerShell,
    '# nota\n$x = Get-ChildItem -Path "C:\\a" | Out-Null\nexit 1\n',
  ],
  ['lotes', lenguajeLote, '@echo off\r\nREM nota\r\nset A=1\r\n:fin\r\nexit /b 0\r\n'],
  ['shell', lenguajeShell, '#!/bin/bash\n# nota\nA="x"\nfor f in *; do echo "$f"; done\n'],
  ['ini', lenguajeIni, '[seccion]\nclave = valor ; nota\n'],
] as const;

describe('lenguajes sencillos: etiquetas de resaltado válidas', () => {
  for (const [nombre, lenguaje, doc] of MUESTRAS) {
    it(nombre, () => {
      const errores: unknown[] = [];
      const original = console.error;
      console.error = (...a: unknown[]) => void errores.push(a);
      try {
        const estado = EditorState.create({ doc, extensions: [lenguaje()] });
        const arbol = ensureSyntaxTree(estado, estado.doc.length, 5000);
        expect(arbol).not.toBeNull();
        const clases: string[] = [];
        highlightTree(arbol!, classHighlighter, (_d, _h, c) => void clases.push(c));
        expect(clases.length).toBeGreaterThan(0);
      } finally {
        console.error = original;
      }
      expect(errores).toEqual([]);
    });
  }

  it('los cmdlets de PowerShell se resaltan como función', () => {
    const estado = EditorState.create({
      doc: 'Get-ChildItem\n',
      extensions: [lenguajePowerShell()],
    });
    const arbol = ensureSyntaxTree(estado, estado.doc.length, 5000)!;
    const clases: string[] = [];
    highlightTree(arbol, classHighlighter, (_d, _h, c) => void clases.push(c));
    expect(clases.join(' ')).toContain('tok-variableName');
  });
});
