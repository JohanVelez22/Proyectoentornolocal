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
  // SQL corre sobre una base SQLite en memoria: cada ejemplo crea lo que consulta.
  sql: {
    hola: "SELECT 'Hola, mundo' AS saludo;\n",
    bucle:
      'WITH RECURSIVE vueltas(n) AS (\n  SELECT 1\n  UNION ALL\n  SELECT n + 1 FROM vueltas WHERE n < 5\n)\nSELECT n AS vuelta FROM vueltas;\n',
    funcion:
      "CREATE TABLE lenguajes (nombre TEXT, anio INTEGER);\nINSERT INTO lenguajes VALUES ('PHP', 1995), ('Python', 1991), ('Go', 2009);\n\nSELECT nombre, anio FROM lenguajes ORDER BY anio;\n",
  },
  go: {
    hola: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tfmt.Println("Hola, mundo")\n}\n',
    bucle:
      'package main\n\nimport "fmt"\n\nfunc main() {\n\tfor i := 1; i <= 5; i++ {\n\t\tfmt.Println("Vuelta", i)\n\t}\n}\n',
    funcion:
      'package main\n\nimport "fmt"\n\nfunc saludar(nombre string) string {\n\treturn "Hola, " + nombre\n}\n\nfunc main() {\n\tfmt.Println(saludar("WolfCore"))\n}\n',
  },
  java: {
    hola: 'public class Programa {\n    public static void main(String[] args) {\n        System.out.println("Hola, mundo");\n    }\n}\n',
    bucle:
      'public class Programa {\n    public static void main(String[] args) {\n        for (int i = 1; i <= 5; i++) {\n            System.out.println("Vuelta " + i);\n        }\n    }\n}\n',
    funcion:
      'public class Programa {\n    static String saludar(String nombre) {\n        return "Hola, " + nombre;\n    }\n\n    public static void main(String[] args) {\n        System.out.println(saludar("WolfCore"));\n    }\n}\n',
  },
  typescript: {
    hola: "console.log('Hola, mundo');\n",
    bucle: 'for (let i = 1; i <= 5; i++) {\n  console.log(`Vuelta ${i}`);\n}\n',
    funcion:
      "function saludar(nombre: string): string {\n  return `Hola, ${nombre}`;\n}\n\nconsole.log(saludar('WolfCore'));\n",
  },
  ruby: {
    hola: "puts 'Hola, mundo'\n",
    bucle: '(1..5).each do |i|\n  puts "Vuelta #{i}"\nend\n',
    funcion: 'def saludar(nombre)\n  "Hola, #{nombre}"\nend\n\nputs saludar("WolfCore")\n',
  },
  dart: {
    hola: "void main() {\n  print('Hola, mundo');\n}\n",
    bucle: "void main() {\n  for (var i = 1; i <= 5; i++) {\n    print('Vuelta $i');\n  }\n}\n",
    funcion:
      "String saludar(String nombre) => 'Hola, $nombre';\n\nvoid main() {\n  print(saludar('WolfCore'));\n}\n",
  },
  rust: {
    hola: 'fn main() {\n    println!("Hola, mundo");\n}\n',
    bucle: 'fn main() {\n    for i in 1..=5 {\n        println!("Vuelta {}", i);\n    }\n}\n',
    funcion:
      'fn saludar(nombre: &str) -> String {\n    format!("Hola, {}", nombre)\n}\n\nfn main() {\n    println!("{}", saludar("WolfCore"));\n}\n',
  },
  zig: {
    hola: 'const std = @import("std");\n\npub fn main() void {\n    std.debug.print("Hola, mundo\\n", .{});\n}\n',
    bucle:
      'const std = @import("std");\n\npub fn main() void {\n    var i: u32 = 1;\n    while (i <= 5) : (i += 1) {\n        std.debug.print("Vuelta {d}\\n", .{i});\n    }\n}\n',
    funcion:
      'const std = @import("std");\n\nfn doble(n: u32) u32 {\n    return n * 2;\n}\n\npub fn main() void {\n    std.debug.print("El doble de 21 es {d}\\n", .{doble(21)});\n}\n',
  },
  csharp: {
    hola: 'Console.WriteLine("Hola, mundo");\n',
    bucle: 'for (var i = 1; i <= 5; i++)\n{\n    Console.WriteLine($"Vuelta {i}");\n}\n',
    funcion:
      'static string Saludar(string nombre) => $"Hola, {nombre}";\n\nConsole.WriteLine(Saludar("WolfCore"));\n',
  },
  bash: {
    hola: 'echo "Hola, mundo"\n',
    bucle: 'for i in 1 2 3 4 5; do\n  echo "Vuelta $i"\ndone\n',
    funcion: 'saludar() {\n  echo "Hola, $1"\n}\n\nsaludar "WolfCore"\n',
  },
};

/** Extensión del archivo que da el resaltado de cada lenguaje. */
export const ARCHIVO_RESALTADO: Record<LenguajeJuego, string> = {
  php: 'programa.php',
  javascript: 'programa.js',
  python: 'programa.py',
  sql: 'programa.sql',
  go: 'programa.go',
  java: 'programa.java',
  bash: 'programa.sh',
  typescript: 'programa.ts',
  ruby: 'programa.rb',
  dart: 'programa.dart',
  rust: 'programa.rs',
  zig: 'programa.zig',
  csharp: 'programa.cs',
};

/** ¿El texto es exactamente uno de los ejemplos (de cualquier lenguaje)? */
export function esEjemplo(codigo: string): boolean {
  const limpio = codigo.trim();
  return Object.values(EJEMPLOS_JUEGO).some((porId) =>
    Object.values(porId).some((e) => e.trim() === limpio),
  );
}
