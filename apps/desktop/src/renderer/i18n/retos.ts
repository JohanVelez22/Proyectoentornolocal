/**
 * Retos de aprendizaje del Área de juego (ronda de usuario): preguntas cortas por lenguaje, sin red
 * y sin ejecutar nada (las respuestas están aquí y se comprobaron: las de JavaScript, Python y SQL
 * ejecutándolas en la prueba `retos.test.ts`; las de PHP y Git, revisadas a mano con la
 * documentación oficial y anotadas en su explicación).
 *
 * El código y las opciones no se traducen (son código). La pregunta (en las de Git) y la explicación
 * van en español y en inglés aquí, y en los otros 14 idiomas en `retosTextos/` (por id de reto); si
 * a un idioma le falta un texto, se muestra el inglés.
 */
import type { IdiomaUi } from '@pel/core';
import { TEXTOS_RETOS } from './retosTextos';

export const LENGUAJES_RETO = ['php', 'javascript', 'python', 'sql', 'git'] as const;
export type LenguajeReto = (typeof LENGUAJES_RETO)[number];
export const NIVELES_RETO = ['facil', 'medio', 'dificil'] as const;
export type NivelReto = (typeof NIVELES_RETO)[number];
/** imprime: «¿Qué imprime?»; completa: «Completa ___»; error: «¿En qué línea está el error?»; orden: elegir la orden. */
export type TipoReto = 'imprime' | 'completa' | 'error' | 'orden';

export interface TextoBilingue {
  es: string;
  en: string;
}

export interface TablaReto {
  nombre: string;
  columnas: string[];
  filas: (string | number | null)[][];
}

export interface Reto {
  id: string;
  lenguaje: LenguajeReto;
  nivel: NivelReto;
  tipo: TipoReto;
  /** Código que se muestra (en `completa`, con `___` donde va la respuesta). */
  codigo: string;
  /** En `error`, números de línea; en las demás, el texto exacto de cada opción. '' = ninguna fila. */
  opciones: string[];
  correcta: number;
  /** Lo que debe imprimir el código completo (en `completa`). */
  salida?: string;
  /** Pregunta propia (Git). */
  pregunta?: TextoBilingue;
  /** Tablas que lee la consulta (SQL). */
  tablas?: TablaReto[];
  explicacion: TextoBilingue;
}

const CLIENTES: TablaReto = {
  nombre: 'clientes',
  columnas: ['id', 'nombre', 'ciudad', 'edad'],
  filas: [
    [1, 'Ana', 'Bogotá', 30],
    [2, 'Luis', 'Cali', 25],
    [3, 'Eva', 'Bogotá', 41],
    [4, 'Juan', 'Medellín', null],
  ],
};
const PEDIDOS: TablaReto = {
  nombre: 'pedidos',
  columnas: ['id', 'cliente_id', 'total'],
  filas: [
    [1, 1, 100],
    [2, 1, 50],
    [3, 3, 70],
  ],
};

const e = (es: string, en: string): TextoBilingue => ({ es, en });

export const RETOS: readonly Reto[] = [
  // ───────────── JavaScript ─────────────
  {
    id: 'js-typeof-null',
    lenguaje: 'javascript',
    nivel: 'facil',
    tipo: 'imprime',
    codigo: 'console.log(typeof null);',
    opciones: ['null', 'object', 'undefined', 'number'],
    correcta: 1,
    explicacion: e(
      'typeof null devuelve "object": es un error histórico de JavaScript que se conserva por compatibilidad.',
      'typeof null returns "object": a historical JavaScript bug kept for compatibility.',
    ),
  },
  {
    id: 'js-suma-texto',
    lenguaje: 'javascript',
    nivel: 'facil',
    tipo: 'imprime',
    codigo: "console.log(1 + '2');",
    opciones: ['3', '12', 'NaN', 'TypeError'],
    correcta: 1,
    explicacion: e(
      'Si uno de los operandos de + es un texto, + concatena: 1 se convierte en "1" y queda "12".',
      'If either operand of + is a string, + concatenates: 1 becomes "1" and the result is "12".',
    ),
  },
  {
    id: 'js-length',
    lenguaje: 'javascript',
    nivel: 'facil',
    tipo: 'imprime',
    codigo: 'console.log([1, 2, 3].length);',
    opciones: ['2', '4', '3', 'undefined'],
    correcta: 2,
    explicacion: e(
      'length es el número de elementos del arreglo: 3. Los índices van de 0 a 2.',
      'length is the number of elements: 3. Indexes go from 0 to 2.',
    ),
  },
  {
    id: 'js-join',
    lenguaje: 'javascript',
    nivel: 'facil',
    tipo: 'completa',
    codigo: "const nombres = ['ana', 'luis'];\nconsole.log(nombres.___(', '));",
    salida: 'ana, luis',
    opciones: ['join', 'concat', 'split', 'push'],
    correcta: 0,
    explicacion: e(
      'join une los elementos en un texto con el separador indicado. split hace lo contrario (sobre un texto).',
      'join turns the elements into one string with the given separator. split does the opposite (on a string).',
    ),
  },
  {
    id: 'js-const',
    lenguaje: 'javascript',
    nivel: 'facil',
    tipo: 'error',
    codigo: 'const total = 10;\ntotal = total + 5;\nconsole.log(total);',
    opciones: ['1', '2', '3'],
    correcta: 1,
    explicacion: e(
      'Una constante (const) no se puede reasignar: la línea 2 lanza TypeError. Use let si el valor cambia.',
      'A const cannot be reassigned: line 2 throws a TypeError. Use let if the value changes.',
    ),
  },
  {
    id: 'js-coma-flotante',
    lenguaje: 'javascript',
    nivel: 'medio',
    tipo: 'imprime',
    codigo: 'console.log(0.1 + 0.2 === 0.3);',
    opciones: ['true', 'false', 'undefined', 'NaN'],
    correcta: 1,
    explicacion: e(
      'Los números son de coma flotante binaria: 0.1 + 0.2 da 0.30000000000000004, así que no es igual a 0.3.',
      'Numbers are binary floating point: 0.1 + 0.2 is 0.30000000000000004, so it is not equal to 0.3.',
    ),
  },
  {
    id: 'js-sort',
    lenguaje: 'javascript',
    nivel: 'medio',
    tipo: 'imprime',
    codigo: "console.log([10, 1, 2].sort().join(','));",
    opciones: ['1,2,10', '10,2,1', '1,10,2', '2,1,10'],
    correcta: 2,
    explicacion: e(
      'sort() sin función compara como texto: "10" va antes que "2". Para números: sort((a, b) => a - b).',
      'sort() without a function compares as strings: "10" comes before "2". For numbers: sort((a, b) => a - b).',
    ),
  },
  {
    id: 'js-bloque',
    lenguaje: 'javascript',
    nivel: 'medio',
    tipo: 'imprime',
    codigo: 'let x = 5;\n{\n  let x = 10;\n}\nconsole.log(x);',
    opciones: ['10', '5', 'undefined', 'ReferenceError'],
    correcta: 1,
    explicacion: e(
      'let tiene ámbito de bloque: la x de dentro de las llaves es otra variable. Fuera sigue valiendo 5.',
      'let is block scoped: the x inside the braces is a different variable. Outside it is still 5.',
    ),
  },
  {
    id: 'js-filter',
    lenguaje: 'javascript',
    nivel: 'medio',
    tipo: 'completa',
    codigo: "const n = [1, 2, 3, 4].___((x) => x % 2 === 0);\nconsole.log(n.join(','));",
    salida: '2,4',
    opciones: ['map', 'filter', 'find', 'some'],
    correcta: 1,
    explicacion: e(
      'filter devuelve un arreglo nuevo con los elementos que cumplen la condición. map transformaría todos; find devuelve solo el primero.',
      'filter returns a new array with the elements that pass the test. map would transform all of them; find returns only the first.',
    ),
  },
  {
    id: 'js-undefined-prop',
    lenguaje: 'javascript',
    nivel: 'medio',
    tipo: 'error',
    codigo:
      "const usuario = { nombre: 'Ana' };\nconsole.log(usuario.direccion.calle);\nconsole.log('fin');",
    opciones: ['1', '2', '3'],
    correcta: 1,
    explicacion: e(
      'usuario.direccion es undefined y leer .calle de undefined lanza TypeError. usuario.direccion?.calle lo evita.',
      'usuario.direccion is undefined and reading .calle from undefined throws a TypeError. usuario.direccion?.calle avoids it.',
    ),
  },
  {
    id: 'js-multiplica-texto',
    lenguaje: 'javascript',
    nivel: 'medio',
    tipo: 'imprime',
    codigo: "console.log('5' * '2');",
    opciones: ['52', '10', 'NaN', 'TypeError'],
    correcta: 1,
    explicacion: e(
      'A diferencia de +, el operador * siempre convierte a número: "5" * "2" es 10.',
      'Unlike +, the * operator always converts to numbers: "5" * "2" is 10.',
    ),
  },
  {
    id: 'js-typeof-nan',
    lenguaje: 'javascript',
    nivel: 'medio',
    tipo: 'imprime',
    codigo: 'console.log(typeof NaN);',
    opciones: ['NaN', 'number', 'undefined', 'object'],
    correcta: 1,
    explicacion: e(
      'NaN («no es un número») es, curiosamente, un valor del tipo number. Para detectarlo use Number.isNaN().',
      'NaN («not a number») is, oddly, a value of type number. Use Number.isNaN() to detect it.',
    ),
  },
  {
    id: 'js-var-timeout',
    lenguaje: 'javascript',
    nivel: 'dificil',
    tipo: 'imprime',
    codigo: 'for (var i = 0; i < 3; i++) {\n  setTimeout(() => console.log(i), 0);\n}',
    opciones: ['0 1 2', '3 3 3', '0 0 0', '2 2 2'],
    correcta: 1,
    explicacion: e(
      'var no crea una variable por vuelta: cuando se ejecutan los setTimeout el bucle ya terminó e i vale 3. Con let saldría 0 1 2.',
      'var does not create one variable per iteration: when the timeouts run the loop has finished and i is 3. With let it prints 0 1 2.',
    ),
  },
  {
    id: 'js-microtarea',
    lenguaje: 'javascript',
    nivel: 'dificil',
    tipo: 'imprime',
    codigo: "console.log('a');\nPromise.resolve().then(() => console.log('b'));\nconsole.log('c');",
    opciones: ['a b c', 'a c b', 'c a b', 'b a c'],
    correcta: 1,
    explicacion: e(
      'El then de una promesa resuelta se ejecuta como microtarea, cuando termina el código actual: primero a y c, después b.',
      'The then of a resolved promise runs as a microtask, after the current code finishes: first a and c, then b.',
    ),
  },
  {
    id: 'js-spread',
    lenguaje: 'javascript',
    nivel: 'dificil',
    tipo: 'completa',
    codigo:
      "const original = { nombre: 'Ana', edad: 30 };\nconst copia = { ___, edad: 31 };\nconsole.log(copia.nombre, copia.edad);",
    salida: 'Ana 31',
    opciones: ['...original', 'original', '*original', '&original'],
    correcta: 0,
    explicacion: e(
      'La sintaxis de propagación (...) copia las propiedades de original; la edad escrita después la sobrescribe.',
      'Spread syntax (...) copies the properties of original; the edad written after it overrides it.',
    ),
  },
  {
    id: 'js-await',
    lenguaje: 'javascript',
    nivel: 'dificil',
    tipo: 'error',
    codigo:
      'async function cargar() {\n  return 42;\n}\nconst valor = cargar();\nconsole.log(valor + 1);',
    opciones: ['1', '2', '4', '5'],
    correcta: 2,
    explicacion: e(
      'Una función async devuelve una promesa: en la línea 4 falta await (const valor = await cargar();). Sin él se imprime «[object Promise]1».',
      'An async function returns a promise: line 4 is missing await (const valor = await cargar();). Without it «[object Promise]1» is printed.',
    ),
  },

  // ───────────── Python ─────────────
  {
    id: 'py-len',
    lenguaje: 'python',
    nivel: 'facil',
    tipo: 'imprime',
    codigo: 'print(len("hola"))',
    opciones: ['3', '4', '5', 'error'],
    correcta: 1,
    explicacion: e(
      'len cuenta los caracteres del texto: h, o, l, a son 4.',
      'len counts the characters: h, o, l, a are 4.',
    ),
  },
  {
    id: 'py-division-entera',
    lenguaje: 'python',
    nivel: 'facil',
    tipo: 'imprime',
    codigo: 'print(7 // 2)',
    opciones: ['3.5', '3', '4', '3.0'],
    correcta: 1,
    explicacion: e(
      '// es la división entera (redondea hacia abajo): 7 // 2 es 3. La división normal 7 / 2 daría 3.5.',
      '// is floor division: 7 // 2 is 3. Normal division 7 / 2 would give 3.5.',
    ),
  },
  {
    id: 'py-repetir',
    lenguaje: 'python',
    nivel: 'facil',
    tipo: 'imprime',
    codigo: 'print("ab" * 3)',
    opciones: ['ab3', 'ababab', 'error', 'aaabbb'],
    correcta: 1,
    explicacion: e(
      'Multiplicar un texto por un entero lo repite: "ab" tres veces.',
      'Multiplying a string by an integer repeats it: "ab" three times.',
    ),
  },
  {
    id: 'py-append',
    lenguaje: 'python',
    nivel: 'facil',
    tipo: 'completa',
    codigo: 'frutas = ["pera", "uva"]\nfrutas.___("kiwi")\nprint(len(frutas))',
    salida: '3',
    opciones: ['append', 'push', 'add', 'insert'],
    correcta: 0,
    explicacion: e(
      'append añade al final de la lista. push no existe en las listas de Python; add es de los conjuntos e insert pide también la posición.',
      'append adds to the end of the list. Python lists have no push; add belongs to sets and insert also needs a position.',
    ),
  },
  {
    id: 'py-dos-puntos',
    lenguaje: 'python',
    nivel: 'facil',
    tipo: 'error',
    codigo: 'edad = 20\nif edad >= 18\n    print("adulto")',
    opciones: ['1', '2', '3'],
    correcta: 1,
    explicacion: e(
      'Falta el dos puntos al final del if (línea 2): if edad >= 18:',
      'The colon is missing at the end of the if (line 2): if edad >= 18:',
    ),
  },
  {
    id: 'py-indice-negativo',
    lenguaje: 'python',
    nivel: 'medio',
    tipo: 'imprime',
    codigo: 'print([1, 2, 3][-1])',
    opciones: ['1', '3', 'error', 'None'],
    correcta: 1,
    explicacion: e(
      'Los índices negativos cuentan desde el final: -1 es el último elemento.',
      'Negative indexes count from the end: -1 is the last element.',
    ),
  },
  {
    id: 'py-bool-vacio',
    lenguaje: 'python',
    nivel: 'medio',
    tipo: 'imprime',
    codigo: 'print(bool(""))',
    opciones: ['True', 'False', 'None', '""'],
    correcta: 1,
    explicacion: e(
      'Un texto vacío es «falso» en Python, igual que 0, None, [] y {}.',
      'An empty string is falsy in Python, like 0, None, [] and {}.',
    ),
  },
  {
    id: 'py-potencia',
    lenguaje: 'python',
    nivel: 'medio',
    tipo: 'completa',
    codigo: 'cuadrados = [n ___ 2 for n in range(4)]\nprint(cuadrados)',
    salida: '[0, 1, 4, 9]',
    opciones: ['^', '**', '*', '//'],
    correcta: 1,
    explicacion: e(
      '** es la potencia. ^ en Python es el «o exclusivo» bit a bit, no la potencia.',
      '** is exponentiation. In Python ^ is bitwise XOR, not a power.',
    ),
  },
  {
    id: 'py-str-int',
    lenguaje: 'python',
    nivel: 'medio',
    tipo: 'error',
    codigo: 'total = 0\nfor n in [1, 2, 3]:\n    total += n\nprint("Total: " + total)',
    opciones: ['1', '2', '3', '4'],
    correcta: 3,
    explicacion: e(
      'No se puede sumar un texto y un entero (TypeError en la línea 4). Use f"Total: {total}" o str(total).',
      'You cannot add a string and an int (TypeError on line 4). Use f"Total: {total}" or str(total).',
    ),
  },
  {
    id: 'py-flotante',
    lenguaje: 'python',
    nivel: 'medio',
    tipo: 'imprime',
    codigo: 'print(0.1 + 0.2 == 0.3)',
    opciones: ['True', 'False', 'None', 'error'],
    correcta: 1,
    explicacion: e(
      'Como en casi todos los lenguajes, 0.1 + 0.2 da 0.30000000000000004. Para comparar decimales use math.isclose().',
      'As in most languages, 0.1 + 0.2 is 0.30000000000000004. Use math.isclose() to compare decimals.',
    ),
  },
  {
    id: 'py-comprension-if',
    lenguaje: 'python',
    nivel: 'medio',
    tipo: 'imprime',
    codigo: 'x = [i for i in range(5) if i % 2]\nprint(x)',
    opciones: ['[0, 2, 4]', '[1, 3]', '[1, 3, 5]', '[]'],
    correcta: 1,
    explicacion: e(
      'i % 2 vale 1 (verdadero) para los impares: de 0 a 4 quedan 1 y 3.',
      'i % 2 is 1 (true) for odd numbers: from 0 to 4 that leaves 1 and 3.',
    ),
  },
  {
    id: 'py-sorted',
    lenguaje: 'python',
    nivel: 'dificil',
    tipo: 'imprime',
    codigo: 'numeros = [3, 1, 2]\nprint(sorted(numeros), numeros)',
    opciones: [
      '[1, 2, 3] [1, 2, 3]',
      '[1, 2, 3] [3, 1, 2]',
      'None [1, 2, 3]',
      '[3, 1, 2] [1, 2, 3]',
    ],
    correcta: 1,
    explicacion: e(
      'sorted() devuelve una lista nueva y no toca la original. numeros.sort() sí la cambiaría (y devolvería None).',
      'sorted() returns a new list and leaves the original alone. numeros.sort() would change it (and return None).',
    ),
  },
  {
    id: 'py-defecto-mutable',
    lenguaje: 'python',
    nivel: 'dificil',
    tipo: 'imprime',
    codigo:
      'def agregar(x, lista=[]):\n    lista.append(x)\n    return lista\n\nagregar(1)\nprint(agregar(2))',
    opciones: ['[2]', '[1, 2]', '[1]', 'error'],
    correcta: 1,
    explicacion: e(
      'El valor por defecto [] se crea una sola vez, al definir la función, y se comparte entre llamadas. Use lista=None y créela dentro.',
      'The default [] is created once, when the function is defined, and shared between calls. Use lista=None and create it inside.',
    ),
  },
  {
    id: 'py-referencia',
    lenguaje: 'python',
    nivel: 'dificil',
    tipo: 'imprime',
    codigo: 'a = [1, 2]\nb = a\nb.append(3)\nprint(a)',
    opciones: ['[1, 2]', '[1, 2, 3]', '[3]', 'error'],
    correcta: 1,
    explicacion: e(
      'b = a no copia la lista: los dos nombres apuntan a la misma. Para copiarla use a.copy() o list(a).',
      'b = a does not copy the list: both names point to the same one. Use a.copy() or list(a) to copy it.',
    ),
  },
  {
    id: 'py-items',
    lenguaje: 'python',
    nivel: 'dificil',
    tipo: 'completa',
    codigo:
      'datos = {"ana": 30, "luis": 25}\nfor nombre, edad in datos.___():\n    print(nombre, edad)',
    salida: 'ana 30\nluis 25',
    opciones: ['items', 'values', 'keys', 'entries'],
    correcta: 0,
    explicacion: e(
      'items() da pares (clave, valor) que se desempaquetan en nombre y edad. entries no existe en Python.',
      'items() yields (key, value) pairs that unpack into nombre and edad. entries does not exist in Python.',
    ),
  },
  {
    id: 'py-global',
    lenguaje: 'python',
    nivel: 'dificil',
    tipo: 'error',
    codigo: 'contador = 0\ndef sumar():\n    contador += 1\nsumar()',
    opciones: ['1', '2', '3', '4'],
    correcta: 2,
    explicacion: e(
      'Al asignar contador dentro de la función, Python la trata como local y la línea 3 la lee antes de tener valor (UnboundLocalError). Hace falta global contador.',
      'Assigning contador inside the function makes it local, so line 3 reads it before it has a value (UnboundLocalError). It needs global contador.',
    ),
  },

  // ───────────── PHP (revisadas con php.net; PHP 8) ─────────────
  {
    id: 'php-strlen',
    lenguaje: 'php',
    nivel: 'facil',
    tipo: 'imprime',
    codigo: '<?php\necho strlen("hola");',
    opciones: ['3', '4', '5', 'hola'],
    correcta: 1,
    explicacion: e(
      'strlen devuelve la longitud del texto: 4.',
      'strlen returns the length of the string: 4.',
    ),
  },
  {
    id: 'php-suma-texto',
    lenguaje: 'php',
    nivel: 'facil',
    tipo: 'imprime',
    codigo: '<?php\necho "5" + 3;',
    opciones: ['53', '8', 'error', '"8"'],
    correcta: 1,
    explicacion: e(
      'En PHP + siempre es suma: el texto numérico "5" se convierte en 5. Para unir textos se usa el punto (.).',
      'In PHP + is always addition: the numeric string "5" becomes 5. Strings are joined with the dot (.).',
    ),
  },
  {
    id: 'php-interpolacion',
    lenguaje: 'php',
    nivel: 'facil',
    tipo: 'imprime',
    codigo: '<?php\n$nombre = "Ana";\necho "Hola $nombre";',
    opciones: ['Hola $nombre', 'Hola Ana', 'Hola', 'error'],
    correcta: 1,
    explicacion: e(
      'Entre comillas dobles PHP sustituye las variables. Con comillas simples saldría «Hola $nombre».',
      'Inside double quotes PHP interpolates variables. With single quotes it would print «Hola $nombre».',
    ),
  },
  {
    id: 'php-count',
    lenguaje: 'php',
    nivel: 'facil',
    tipo: 'completa',
    codigo: '<?php\n$frutas = ["pera", "uva"];\necho ___($frutas);',
    salida: '2',
    opciones: ['count', 'length', 'size', 'strlen'],
    correcta: 0,
    explicacion: e(
      'count() cuenta los elementos de un arreglo. strlen es para textos; length y size no son funciones de PHP.',
      'count() counts the elements of an array. strlen is for strings; length and size are not PHP functions.',
    ),
  },
  {
    id: 'php-punto-y-coma',
    lenguaje: 'php',
    nivel: 'facil',
    tipo: 'error',
    codigo: '<?php\n$total = 10\necho $total;',
    opciones: ['1', '2', '3'],
    correcta: 1,
    explicacion: e(
      'Falta el punto y coma al final de la línea 2. PHP avisa en la línea 3 («unexpected token echo») porque ahí descubre el problema.',
      'The semicolon is missing at the end of line 2. PHP reports line 3 («unexpected token echo») because that is where it notices.',
    ),
  },
  {
    id: 'php-division',
    lenguaje: 'php',
    nivel: 'medio',
    tipo: 'imprime',
    codigo: '<?php\necho 10 / 4;',
    opciones: ['2', '2.5', '3', '2,5'],
    correcta: 1,
    explicacion: e(
      '/ devuelve un decimal si la división no es exacta: 2.5. Para la división entera use intdiv(10, 4).',
      '/ returns a float when the division is not exact: 2.5. Use intdiv(10, 4) for integer division.',
    ),
  },
  {
    id: 'php-comparacion-8',
    lenguaje: 'php',
    nivel: 'medio',
    tipo: 'imprime',
    codigo: '<?php\nvar_dump(0 == "a");',
    opciones: ['bool(true)', 'bool(false)', 'int(0)', 'NULL'],
    correcta: 1,
    explicacion: e(
      'Desde PHP 8, al comparar un número con un texto no numérico se comparan como textos: "0" no es "a". En PHP 7 daba true.',
      'Since PHP 8, comparing a number with a non-numeric string compares them as strings: "0" is not "a". PHP 7 returned true.',
    ),
  },
  {
    id: 'php-precedencia-punto',
    lenguaje: 'php',
    nivel: 'medio',
    tipo: 'imprime',
    codigo: '<?php\necho "Total: " . 3 + 2;',
    opciones: ['Total: 32', 'Total: 5', '5', 'error'],
    correcta: 1,
    explicacion: e(
      'Desde PHP 8, + y - tienen más prioridad que el punto: se calcula 3 + 2 y luego se une. En PHP 7 era un error de tipo.',
      'Since PHP 8, + and - bind tighter than the dot: 3 + 2 is computed first and then joined. In PHP 7 it was a type error.',
    ),
  },
  {
    id: 'php-array-filter',
    lenguaje: 'php',
    nivel: 'medio',
    tipo: 'completa',
    codigo:
      '<?php\n$n = [1, 2, 3, 4];\n$pares = array_filter($n, fn($x) => $x % 2 ___ 0);\necho implode(",", $pares);',
    salida: '2,4',
    opciones: ['===', '=', '!==', '=>'],
    correcta: 0,
    explicacion: e(
      '=== compara valor y tipo: los pares dan resto 0. Un solo = sería una asignación y aquí es un error de sintaxis.',
      '=== compares value and type: even numbers have remainder 0. A single = would be an assignment and is a syntax error here.',
    ),
  },
  {
    id: 'php-argumentos',
    lenguaje: 'php',
    nivel: 'medio',
    tipo: 'error',
    codigo: '<?php\nfunction doble($n) {\n    return $n * 2;\n}\necho doble();',
    opciones: ['2', '3', '4', '5'],
    correcta: 3,
    explicacion: e(
      'doble() necesita un argumento y en la línea 5 se llama sin ninguno: ArgumentCountError.',
      'doble() needs one argument and line 5 calls it with none: ArgumentCountError.',
    ),
  },
  {
    id: 'php-repeat',
    lenguaje: 'php',
    nivel: 'medio',
    tipo: 'imprime',
    codigo: '<?php\necho str_repeat("ab", 2) . strtoupper("c");',
    opciones: ['ababC', 'abab c', 'ABABc', 'ab2C'],
    correcta: 0,
    explicacion: e(
      'str_repeat repite «ab» dos veces y strtoupper pasa «c» a mayúscula; el punto los une.',
      'str_repeat repeats «ab» twice and strtoupper uppercases «c»; the dot joins them.',
    ),
  },
  {
    id: 'php-referencia-foreach',
    lenguaje: 'php',
    nivel: 'dificil',
    tipo: 'imprime',
    codigo:
      '<?php\n$a = [1, 2, 3];\nforeach ($a as &$v) {}\nforeach ($a as $v) {}\necho implode(",", $a);',
    opciones: ['1,2,3', '1,2,2', '3,3,3', '1,1,1'],
    correcta: 1,
    explicacion: e(
      'Tras el primer foreach, $v sigue siendo una referencia a $a[2]. El segundo foreach escribe en $a[2] cada valor: 1, luego 2 y luego su propio valor (2). Haga unset($v) tras un foreach por referencia.',
      'After the first foreach, $v is still a reference to $a[2]. The second foreach writes each value into $a[2]: 1, then 2, then itself (2). unset($v) after a by-reference foreach.',
    ),
  },
  {
    id: 'php-intdiv',
    lenguaje: 'php',
    nivel: 'dificil',
    tipo: 'imprime',
    codigo: '<?php\necho intdiv(7, 2) . " " . 7 % 3;',
    opciones: ['3 1', '3.5 1', '3 2', 'error'],
    correcta: 0,
    explicacion: e(
      'intdiv(7, 2) es 3 y % tiene más prioridad que el punto: 7 % 3 es 1. Resultado «3 1».',
      'intdiv(7, 2) is 3 and % binds tighter than the dot: 7 % 3 is 1. Result «3 1».',
    ),
  },
  {
    id: 'php-null-coalescing',
    lenguaje: 'php',
    nivel: 'dificil',
    tipo: 'imprime',
    codigo: '<?php\n$x = null;\necho $x ?? "vacío";',
    opciones: ['NULL', 'vacío', '0', 'error'],
    correcta: 1,
    explicacion: e(
      '?? devuelve el valor de la izquierda si existe y no es null; si no, el de la derecha.',
      '?? returns the left value if it is set and not null; otherwise the right one.',
    ),
  },
  {
    id: 'php-promocion',
    lenguaje: 'php',
    nivel: 'dificil',
    tipo: 'completa',
    codigo:
      '<?php\nclass Punto {\n    public function __construct(___ int $x = 0) {}\n}\necho (new Punto(5))->x;',
    salida: '5',
    opciones: ['public', 'var', 'static', 'const'],
    correcta: 0,
    explicacion: e(
      'La promoción de propiedades del constructor (PHP 8) declara y asigna $x con solo escribir su visibilidad: public int $x.',
      'Constructor property promotion (PHP 8) declares and assigns $x just by writing its visibility: public int $x.',
    ),
  },
  {
    id: 'php-privada',
    lenguaje: 'php',
    nivel: 'dificil',
    tipo: 'error',
    codigo:
      '<?php\nclass Gato {\n    private string $nombre = "Michi";\n}\n$g = new Gato();\necho $g->nombre;',
    opciones: ['2', '3', '5', '6'],
    correcta: 3,
    explicacion: e(
      'La propiedad es private: fuera de la clase no se puede leer (línea 6, «Cannot access private property»). Añada un método getNombre() o hágala public.',
      'The property is private: it cannot be read outside the class (line 6, «Cannot access private property»). Add a getNombre() method or make it public.',
    ),
  },

  // ───────────── SQL (comprobadas con SQLite; válidas también en MySQL y PostgreSQL) ─────────────
  {
    id: 'sql-count',
    lenguaje: 'sql',
    nivel: 'facil',
    tipo: 'imprime',
    tablas: [CLIENTES],
    codigo: 'SELECT COUNT(*) FROM clientes;',
    opciones: ['3', '4', '5', '0'],
    correcta: 1,
    explicacion: e(
      'COUNT(*) cuenta todas las filas, también las que tienen NULL: 4.',
      'COUNT(*) counts every row, including those with NULLs: 4.',
    ),
  },
  {
    id: 'sql-where',
    lenguaje: 'sql',
    nivel: 'facil',
    tipo: 'imprime',
    tablas: [CLIENTES],
    codigo: "SELECT nombre FROM clientes WHERE ciudad = 'Cali';",
    opciones: ['Ana', 'Luis', 'Eva', 'Juan'],
    correcta: 1,
    explicacion: e(
      'WHERE se queda solo con las filas de Cali: la de Luis.',
      'WHERE keeps only the Cali rows: Luis.',
    ),
  },
  {
    id: 'sql-count-distinct',
    lenguaje: 'sql',
    nivel: 'facil',
    tipo: 'imprime',
    tablas: [CLIENTES],
    codigo: 'SELECT COUNT(DISTINCT ciudad) FROM clientes;',
    opciones: ['4', '3', '2', '1'],
    correcta: 1,
    explicacion: e(
      'DISTINCT quita las repetidas: Bogotá, Cali y Medellín son 3.',
      'DISTINCT removes duplicates: Bogotá, Cali and Medellín are 3.',
    ),
  },
  {
    id: 'sql-completa-where',
    lenguaje: 'sql',
    nivel: 'facil',
    tipo: 'completa',
    tablas: [CLIENTES],
    codigo: 'SELECT nombre FROM clientes ___ edad > 28;',
    salida: 'Ana\nEva',
    opciones: ['WHERE', 'HAVING', 'IF', 'WHEN'],
    correcta: 0,
    explicacion: e(
      'WHERE filtra filas. HAVING filtra grupos (después de GROUP BY); IF y WHEN no van ahí.',
      'WHERE filters rows. HAVING filters groups (after GROUP BY); IF and WHEN do not go there.',
    ),
  },
  {
    id: 'sql-order-by',
    lenguaje: 'sql',
    nivel: 'facil',
    tipo: 'error',
    tablas: [CLIENTES],
    codigo: "SELECT nombre\nFROM clientes\nWHERE ciudad = 'Bogotá'\nORDER nombre;",
    opciones: ['1', '2', '3', '4'],
    correcta: 3,
    explicacion: e(
      'Falta BY: se escribe ORDER BY nombre (línea 4).',
      'BY is missing: it is ORDER BY nombre (line 4).',
    ),
  },
  {
    id: 'sql-count-columna',
    lenguaje: 'sql',
    nivel: 'medio',
    tipo: 'imprime',
    tablas: [CLIENTES],
    codigo: 'SELECT COUNT(edad) FROM clientes;',
    opciones: ['4', '3', 'NULL', '0'],
    correcta: 1,
    explicacion: e(
      'COUNT(columna) no cuenta los NULL: la edad de Juan falta, así que da 3.',
      'COUNT(column) skips NULLs: Juan has no age, so it is 3.',
    ),
  },
  {
    id: 'sql-group-by',
    lenguaje: 'sql',
    nivel: 'medio',
    tipo: 'imprime',
    tablas: [CLIENTES],
    codigo:
      'SELECT ciudad, COUNT(*) FROM clientes\nGROUP BY ciudad\nORDER BY COUNT(*) DESC\nLIMIT 1;',
    opciones: ['Cali | 1', 'Bogotá | 2', 'Medellín | 1', 'Bogotá | 3'],
    correcta: 1,
    explicacion: e(
      'GROUP BY hace un grupo por ciudad; Bogotá tiene 2 clientes y queda primera al ordenar de mayor a menor.',
      'GROUP BY makes one group per city; Bogotá has 2 customers and comes first when sorted descending.',
    ),
  },
  {
    id: 'sql-igual-null',
    lenguaje: 'sql',
    nivel: 'medio',
    tipo: 'imprime',
    tablas: [CLIENTES],
    codigo: 'SELECT nombre FROM clientes WHERE edad = NULL;',
    opciones: ['Juan', '', 'NULL', 'error'],
    correcta: 1,
    explicacion: e(
      'Nada es igual a NULL (ni siquiera NULL): la comparación da desconocido y no sale ninguna fila. Se escribe WHERE edad IS NULL.',
      'Nothing equals NULL (not even NULL): the comparison is unknown and no row comes back. Write WHERE edad IS NULL.',
    ),
  },
  {
    id: 'sql-avg',
    lenguaje: 'sql',
    nivel: 'medio',
    tipo: 'imprime',
    tablas: [CLIENTES],
    codigo: 'SELECT AVG(edad) FROM clientes;',
    opciones: ['24', '32', 'NULL', '24.0'],
    correcta: 1,
    explicacion: e(
      'AVG ignora los NULL: (30 + 25 + 41) / 3 = 32. Algunos motores lo muestran como 32.0.',
      'AVG ignores NULLs: (30 + 25 + 41) / 3 = 32. Some engines show it as 32.0.',
    ),
  },
  {
    id: 'sql-having',
    lenguaje: 'sql',
    nivel: 'medio',
    tipo: 'completa',
    tablas: [CLIENTES],
    codigo: 'SELECT ciudad, COUNT(*) FROM clientes\nGROUP BY ciudad\n___ COUNT(*) > 1;',
    salida: 'Bogotá | 2',
    opciones: ['WHERE', 'HAVING', 'AND', 'FILTER'],
    correcta: 1,
    explicacion: e(
      'Para filtrar por el resultado de una función de grupo (COUNT) después de GROUP BY se usa HAVING.',
      'To filter by an aggregate (COUNT) after GROUP BY, use HAVING.',
    ),
  },
  {
    id: 'sql-coalesce',
    lenguaje: 'sql',
    nivel: 'medio',
    tipo: 'imprime',
    tablas: [CLIENTES],
    codigo: "SELECT COALESCE(edad, 0) FROM clientes WHERE nombre = 'Juan';",
    opciones: ['NULL', '0', 'Juan', 'error'],
    correcta: 1,
    explicacion: e(
      'COALESCE devuelve el primer valor que no es NULL: la edad de Juan es NULL, así que da 0.',
      'COALESCE returns the first non-NULL value: Juan has a NULL age, so it gives 0.',
    ),
  },
  {
    id: 'sql-join-suma',
    lenguaje: 'sql',
    nivel: 'dificil',
    tipo: 'imprime',
    tablas: [CLIENTES, PEDIDOS],
    codigo:
      'SELECT c.nombre, SUM(p.total)\nFROM clientes c\nJOIN pedidos p ON p.cliente_id = c.id\nGROUP BY c.nombre\nORDER BY 2 DESC\nLIMIT 1;',
    opciones: ['Eva | 70', 'Ana | 150', 'Ana | 100', 'Luis | 0'],
    correcta: 1,
    explicacion: e(
      'JOIN une cada pedido con su cliente; Ana tiene dos pedidos (100 + 50) y es la de mayor suma.',
      'JOIN pairs each order with its customer; Ana has two orders (100 + 50) and the largest sum.',
    ),
  },
  {
    id: 'sql-left-join',
    lenguaje: 'sql',
    nivel: 'dificil',
    tipo: 'imprime',
    tablas: [CLIENTES, PEDIDOS],
    codigo: 'SELECT COUNT(*)\nFROM clientes c\nLEFT JOIN pedidos p ON p.cliente_id = c.id;',
    opciones: ['3', '4', '5', '6'],
    correcta: 2,
    explicacion: e(
      'LEFT JOIN conserva todos los clientes: Ana sale dos veces (dos pedidos) y Luis, Eva y Juan una vez cada uno: 5 filas.',
      'LEFT JOIN keeps every customer: Ana appears twice (two orders) and Luis, Eva and Juan once each: 5 rows.',
    ),
  },
  {
    id: 'sql-in-subconsulta',
    lenguaje: 'sql',
    nivel: 'dificil',
    tipo: 'completa',
    tablas: [CLIENTES, PEDIDOS],
    codigo:
      'SELECT nombre FROM clientes\nWHERE id ___ (SELECT cliente_id FROM pedidos)\nORDER BY id;',
    salida: 'Ana\nEva',
    opciones: ['IN', '=', 'LIKE', 'BETWEEN'],
    correcta: 0,
    explicacion: e(
      'La subconsulta devuelve varias filas (1, 1, 3): hace falta IN. Con = la mayoría de los motores da error porque espera un solo valor.',
      'The subquery returns several rows (1, 1, 3): IN is needed. With = most engines fail because they expect a single value.',
    ),
  },
  {
    id: 'sql-agregado-where',
    lenguaje: 'sql',
    nivel: 'dificil',
    tipo: 'error',
    tablas: [CLIENTES],
    codigo: 'SELECT nombre, edad\nFROM clientes\nWHERE edad > AVG(edad);',
    opciones: ['1', '2', '3'],
    correcta: 2,
    explicacion: e(
      'Las funciones de grupo no se pueden usar en WHERE (línea 3). Use una subconsulta: WHERE edad > (SELECT AVG(edad) FROM clientes).',
      'Aggregates cannot be used in WHERE (line 3). Use a subquery: WHERE edad > (SELECT AVG(edad) FROM clientes).',
    ),
  },
  {
    id: 'sql-group-by-columna',
    lenguaje: 'sql',
    nivel: 'dificil',
    tipo: 'error',
    tablas: [CLIENTES],
    codigo: 'SELECT ciudad, nombre, COUNT(*)\nFROM clientes\nGROUP BY ciudad;',
    opciones: ['1', '2', '3'],
    correcta: 0,
    explicacion: e(
      'nombre no está en GROUP BY ni dentro de una función de grupo (línea 1): PostgreSQL y MySQL (con ONLY_FULL_GROUP_BY, el modo por defecto) lo rechazan. SQLite lo permite, pero el nombre que elige es arbitrario.',
      'nombre is neither in GROUP BY nor inside an aggregate (line 1): PostgreSQL and MySQL (with ONLY_FULL_GROUP_BY, the default) reject it. SQLite allows it, but the name it picks is arbitrary.',
    ),
  },

  // ───────────── Git (revisadas con git-scm.com/docs) ─────────────
  {
    id: 'git-init',
    lenguaje: 'git',
    nivel: 'facil',
    tipo: 'orden',
    codigo: '',
    pregunta: e(
      '¿Qué orden crea un repositorio nuevo en la carpeta actual?',
      'Which command creates a new repository in the current folder?',
    ),
    opciones: ['git start', 'git init', 'git new', 'git create'],
    correcta: 1,
    explicacion: e(
      'git init crea la carpeta .git con un repositorio vacío.',
      'git init creates the .git folder with an empty repository.',
    ),
  },
  {
    id: 'git-status',
    lenguaje: 'git',
    nivel: 'facil',
    tipo: 'orden',
    codigo: '',
    pregunta: e(
      '¿Qué orden muestra qué archivos cambiaron y cuáles están preparados para el commit?',
      'Which command shows which files changed and which are staged for the commit?',
    ),
    opciones: ['git log', 'git show', 'git status', 'git branch'],
    correcta: 2,
    explicacion: e(
      'git status resume el estado: cambios sin preparar, preparados y archivos nuevos.',
      'git status summarises the state: unstaged and staged changes and new files.',
    ),
  },
  {
    id: 'git-commit-m',
    lenguaje: 'git',
    nivel: 'facil',
    tipo: 'completa',
    codigo: 'git commit ___ "Primer commit"',
    pregunta: e(
      'Hacer un commit con su mensaje en la misma línea:',
      'Commit with its message on the same line:',
    ),
    opciones: ['-m', '-c', '--msg', '-t'],
    correcta: 0,
    explicacion: e(
      '-m (o --message) da el mensaje sin abrir el editor.',
      '-m (or --message) gives the message without opening the editor.',
    ),
  },
  {
    id: 'git-push',
    lenguaje: 'git',
    nivel: 'facil',
    tipo: 'orden',
    codigo: '',
    pregunta: e(
      '¿Qué orden sube sus commits a la rama remota?',
      'Which command uploads your commits to the remote branch?',
    ),
    opciones: ['git pull', 'git fetch', 'git push', 'git upload'],
    correcta: 2,
    explicacion: e(
      'git push envía sus commits al remoto. pull y fetch hacen lo contrario: traen.',
      'git push sends your commits to the remote. pull and fetch do the opposite: they download.',
    ),
  },
  {
    id: 'git-switch-c',
    lenguaje: 'git',
    nivel: 'facil',
    tipo: 'completa',
    codigo: 'git switch ___ nueva-rama',
    pregunta: e(
      'Crear una rama y cambiarse a ella en un solo paso:',
      'Create a branch and switch to it in one step:',
    ),
    opciones: ['-c', '-b', '-n', '--new'],
    correcta: 0,
    explicacion: e(
      'git switch -c crea la rama y se cambia a ella. Con checkout era git checkout -b.',
      'git switch -c creates the branch and switches to it. With checkout it was git checkout -b.',
    ),
  },
  {
    id: 'git-fetch',
    lenguaje: 'git',
    nivel: 'medio',
    tipo: 'orden',
    codigo: '',
    pregunta: e(
      '¿Qué orden trae los cambios del remoto SIN mezclarlos con su rama?',
      'Which command downloads remote changes WITHOUT merging them into your branch?',
    ),
    opciones: ['git pull', 'git fetch', 'git merge', 'git clone'],
    correcta: 1,
    explicacion: e(
      'fetch solo descarga; pull es fetch + merge (o rebase).',
      'fetch only downloads; pull is fetch + merge (or rebase).',
    ),
  },
  {
    id: 'git-restore',
    lenguaje: 'git',
    nivel: 'medio',
    tipo: 'orden',
    codigo: '',
    pregunta: e(
      'Descartar los cambios SIN preparar de app.js:',
      'Discard the UNSTAGED changes in app.js:',
    ),
    opciones: ['git restore app.js', 'git reset --hard', 'git revert app.js', 'git rm app.js'],
    correcta: 0,
    explicacion: e(
      'git restore archivo vuelve el archivo a lo preparado o al último commit. reset --hard descartaría TODO el trabajo.',
      'git restore file brings the file back to the staged version or the last commit. reset --hard would discard ALL work.',
    ),
  },
  {
    id: 'git-restore-staged',
    lenguaje: 'git',
    nivel: 'medio',
    tipo: 'orden',
    codigo: '',
    pregunta: e(
      'Sacar app.js del área de preparación sin perder sus cambios:',
      'Unstage app.js without losing its changes:',
    ),
    opciones: [
      'git restore --staged app.js',
      'git checkout app.js',
      'git rm app.js',
      'git reset --hard',
    ],
    correcta: 0,
    explicacion: e(
      '--staged solo quita el archivo de lo preparado; los cambios siguen en la carpeta.',
      '--staged only unstages the file; the changes stay in the working folder.',
    ),
  },
  {
    id: 'git-stash',
    lenguaje: 'git',
    nivel: 'medio',
    tipo: 'orden',
    codigo: '',
    pregunta: e(
      'Guardar unos cambios a medias para cambiar de rama y recuperarlos después:',
      'Put half-done changes aside to switch branches and get them back later:',
    ),
    opciones: ['git stash', 'git save', 'git commit --amend', 'git hold'],
    correcta: 0,
    explicacion: e(
      'git stash los aparta; git stash pop los recupera.',
      'git stash puts them aside; git stash pop brings them back.',
    ),
  },
  {
    id: 'git-log-oneline',
    lenguaje: 'git',
    nivel: 'medio',
    tipo: 'completa',
    codigo: 'git log ___',
    pregunta: e(
      'Ver el historial con una línea por commit:',
      'Show the history with one line per commit:',
    ),
    opciones: ['--oneline', '--short', '-1', '--compact'],
    correcta: 0,
    explicacion: e(
      '--oneline muestra el id corto y el título de cada commit. -1 mostraría solo el último.',
      '--oneline shows the short id and title of each commit. -1 would show only the last one.',
    ),
  },
  {
    id: 'git-reset-soft',
    lenguaje: 'git',
    nivel: 'dificil',
    tipo: 'orden',
    codigo: '',
    pregunta: e(
      'Deshacer el último commit (aún sin publicar) conservando sus cambios preparados:',
      'Undo the last (unpublished) commit keeping its changes staged:',
    ),
    opciones: [
      'git reset --soft HEAD~1',
      'git reset --hard HEAD~1',
      'git revert HEAD',
      'git checkout HEAD~1',
    ],
    correcta: 0,
    explicacion: e(
      '--soft mueve la rama un commit atrás y deja los cambios preparados. --hard los borraría; revert crearía otro commit.',
      '--soft moves the branch back one commit and keeps the changes staged. --hard would delete them; revert would create another commit.',
    ),
  },
  {
    id: 'git-revert',
    lenguaje: 'git',
    nivel: 'dificil',
    tipo: 'orden',
    codigo: '',
    pregunta: e(
      'Deshacer un commit YA publicado sin reescribir el historial:',
      'Undo an ALREADY published commit without rewriting history:',
    ),
    opciones: [
      'git reset --hard <id>',
      'git revert <id>',
      'git rebase -i <id>',
      'git restore <id>',
    ],
    correcta: 1,
    explicacion: e(
      'revert crea un commit nuevo con lo contrario: el historial compartido no cambia, así que nadie pierde trabajo.',
      'revert creates a new commit with the opposite changes: shared history stays as it is, so nobody loses work.',
    ),
  },
  {
    id: 'git-resuelto',
    lenguaje: 'git',
    nivel: 'dificil',
    tipo: 'orden',
    codigo: '',
    pregunta: e(
      'Tras editar un archivo con conflicto en un merge, ¿qué lo marca como resuelto?',
      'After editing a conflicted file during a merge, what marks it as resolved?',
    ),
    opciones: [
      'git resolve archivo',
      'git add archivo',
      'git merge --skip archivo',
      'git mark archivo',
    ],
    correcta: 1,
    explicacion: e(
      'git add prepara la versión resuelta; luego git commit (o git merge --continue) termina el merge.',
      'git add stages the resolved version; then git commit (or git merge --continue) finishes the merge.',
    ),
  },
  {
    id: 'git-amend',
    lenguaje: 'git',
    nivel: 'dificil',
    tipo: 'orden',
    codigo: '',
    pregunta: e(
      'Cambiar el mensaje del último commit (aún sin publicar):',
      'Change the message of the last (unpublished) commit:',
    ),
    opciones: ['git commit --amend', 'git rebase --edit', 'git reword', 'git commit --fix'],
    correcta: 0,
    explicacion: e(
      '--amend reemplaza el último commit; no lo use en commits ya compartidos.',
      '--amend replaces the last commit; do not use it on commits already shared.',
    ),
  },
  {
    id: 'git-cherry-pick',
    lenguaje: 'git',
    nivel: 'dificil',
    tipo: 'orden',
    codigo: '',
    pregunta: e(
      'Traer un único commit de otra rama a la actual:',
      'Bring a single commit from another branch into the current one:',
    ),
    opciones: ['git cherry-pick <id>', 'git merge --one <id>', 'git pick <id>', 'git fetch <id>'],
    correcta: 0,
    explicacion: e(
      'cherry-pick aplica los cambios de ese commit como un commit nuevo en su rama.',
      'cherry-pick applies that commit’s changes as a new commit on your branch.',
    ),
  },
  {
    id: 'git-diff-staged',
    lenguaje: 'git',
    nivel: 'dificil',
    tipo: 'orden',
    codigo: '',
    pregunta: e(
      'Ver qué cambió entre lo preparado y el último commit:',
      'See what changed between the staged changes and the last commit:',
    ),
    opciones: ['git diff', 'git diff --staged', 'git log -p', 'git show'],
    correcta: 1,
    explicacion: e(
      'git diff a secas compara la carpeta con lo preparado; --staged (o --cached) compara lo preparado con el último commit.',
      'Plain git diff compares the working folder with the staged changes; --staged (or --cached) compares the staged changes with the last commit.',
    ),
  },
];

/** Retos de un lenguaje y, si se pide, de un nivel. */
/** Explicación o pregunta de un reto en el idioma pedido; si ese idioma no la trae, en inglés. */
export function textoReto(
  reto: Pick<Reto, 'id' | 'explicacion' | 'pregunta'>,
  campo: 'explicacion' | 'pregunta',
  idioma: IdiomaUi,
): string {
  const base = reto[campo];
  if (!base) return '';
  if (idioma === 'es') return base.es;
  if (idioma === 'en') return base.en;
  return TEXTOS_RETOS[idioma]?.[reto.id]?.[campo] ?? base.en;
}

export function retosDe(lenguaje: LenguajeReto, nivel: NivelReto | 'todos'): Reto[] {
  return RETOS.filter((r) => r.lenguaje === lenguaje && (nivel === 'todos' || r.nivel === nivel));
}

/** Puntos de un acierto según el nivel. */
export const PUNTOS_NIVEL: Record<NivelReto, number> = { facil: 10, medio: 20, dificil: 30 };

/** Orden barajado (Fisher–Yates) con una función aleatoria inyectable para las pruebas. */
export function barajar<T>(lista: readonly T[], azar: () => number = Math.random): T[] {
  const r = [...lista];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [r[i], r[j]] = [r[j]!, r[i]!];
  }
  return r;
}

export interface RecordRetos {
  puntos: number;
  racha: number;
}

const CLAVE_RECORD = 'wolfcore.retos.record';

/** Récord guardado en este equipo (localStorage); si no se puede leer, cero. */
export function leerRecord(almacen: Pick<Storage, 'getItem'> | null): RecordRetos {
  try {
    const v = JSON.parse(almacen?.getItem(CLAVE_RECORD) ?? 'null') as unknown;
    if (v && typeof v === 'object') {
      const o = v as Record<string, unknown>;
      const n = (x: unknown): number =>
        typeof x === 'number' && Number.isInteger(x) && x >= 0 && x < 1e7 ? x : 0;
      return { puntos: n(o['puntos']), racha: n(o['racha']) };
    }
  } catch {
    // dañado o sin acceso: se empieza de cero
  }
  return { puntos: 0, racha: 0 };
}

export function guardarRecord(almacen: Pick<Storage, 'setItem'> | null, r: RecordRetos): void {
  try {
    almacen?.setItem(CLAVE_RECORD, JSON.stringify(r));
  } catch {
    // sin almacenamiento: el récord dura lo que la sesión
  }
}
