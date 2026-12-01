import type { LenguajeJuego } from '@pel/core';

/**
 * Ejemplos de inicio del «Área de juego de código» (G2e). Son texto fijo de la aplicación: el
 * usuario los puede cambiar a su gusto. Todos escriben en la salida estándar y terminan solos.
 */
export const EJEMPLOS = ['hola', 'bucle', 'funcion'] as const;
export type IdEjemplo = (typeof EJEMPLOS)[number];

export const EJEMPLOS_JUEGO: Record<LenguajeJuego, Record<IdEjemplo, string>> = {
  php: {
    hola: '<?php\n\necho "Hola, mundo\\n";\n',
    bucle: '<?php\n\nfor ($i = 1; $i <= 5; $i++) {\n    echo "Vuelta $i\\n";\n}\n',
    funcion:
      '<?php\n\nfunction saludar(string $nombre): string\n{\n    return "Hola, $nombre";\n}\n\necho saludar("WolfCore") . "\\n";\n',
  },
  javascript: {
    hola: "console.log('Hola, mundo');\n",
    bucle: 'for (let i = 1; i <= 5; i++) {\n  console.log(`Vuelta ${i}`);\n}\n',
    funcion:
      "function saludar(nombre) {\n  return `Hola, ${nombre}`;\n}\n\nconsole.log(saludar('WolfCore'));\n",
  },
  python: {
    hola: "print('Hola, mundo')\n",
    bucle: 'for i in range(1, 6):\n    print(f"Vuelta {i}")\n',
    funcion: 'def saludar(nombre):\n    return f"Hola, {nombre}"\n\n\nprint(saludar("WolfCore"))\n',
  },
};

/** Extensión del archivo que da el resaltado de cada lenguaje. */
export const ARCHIVO_RESALTADO: Record<LenguajeJuego, string> = {
  php: 'programa.php',
  javascript: 'programa.js',
  python: 'programa.py',
};

/** ¿El texto es exactamente uno de los ejemplos (de cualquier lenguaje)? */
export function esEjemplo(codigo: string): boolean {
  const limpio = codigo.trim();
  return Object.values(EJEMPLOS_JUEGO).some((porId) =>
    Object.values(porId).some((e) => e.trim() === limpio),
  );
}
